// pages/bmi/bmi.js
// 身材评估 BMI 计算器

// ── BMI 分级配置表（中国标准）──
const BMI_LEVELS = [
  {
    max: 18.5,
    level: '偏瘦',
    color: '#60A5FA',
    icon: ' ',
    advice: '建议适当增加营养摄入，进行力量训练增肌'
  },
  {
    max: 24,
    level: '正常',
    color: '#34D399',
    icon: '✅',
    advice: '体重正常，继续保持健康的生活方式'
  },
  {
    max: 28,
    level: '偏胖',
    color: '#FBBF24',
    icon: '⚠️',
    advice: '建议控制饮食热量，增加有氧运动'
  },
  {
    max: Infinity,
    level: '肥胖',
    color: '#F87171',
    icon: '❌',
    advice: '建议咨询医生，制定科学减重计划'
  }
];

// ── 进度条 BMI 显示范围 ──
const BAR_MIN = 14;
const BAR_MAX = 38;
const BAR_RANGE = BAR_MAX - BAR_MIN; // 24

// 预计算各段宽度百分比（与 BMI 阈值严格对应）
// 偏瘦: [0, 18.5)  → (18.5 - 14) / 24 = 18.75%
// 正常: [18.5, 24)  → (24 - 18.5) / 24 = 22.92%
// 偏胖: [24, 28)    → (28 - 24) / 24   = 16.67%
// 肥胖: [28, 38]    → (38 - 28) / 24   = 41.67%
const BAR_SEGMENTS = [
  { width: ((18.5 - BAR_MIN) / BAR_RANGE * 100).toFixed(2) + '%', color: '#60A5FA' },
  { width: ((24 - 18.5) / BAR_RANGE * 100).toFixed(2) + '%', color: '#34D399' },
  { width: ((28 - 24) / BAR_RANGE * 100).toFixed(2) + '%', color: '#FBBF24' },
  { width: ((BAR_MAX - 28) / BAR_RANGE * 100).toFixed(2) + '%', color: '#F87171' }
];

// ── 参考标准数据（< 等特殊字符用 JS 字符串避免 WXML 实体编码问题）──
const REF_ITEMS = [
  { color: '#60A5FA', range: '< 18.5',     label: '偏瘦' },
  { color: '#34D399', range: '18.5 ~ 23.9', label: '正常' },
  { color: '#FBBF24', range: '24.0 ~ 27.9', label: '偏胖' },
  { color: '#F87171', range: '≥ 28.0',     label: '肥胖' }
];

// ── 默认值 ──
const DEFAULT_HEIGHT = 172; // cm
const DEFAULT_WEIGHT = 65;  // kg

// ── 工具函数 ──
/** 保留一位小数，避免浮点精度问题（如 194.60000000000002）*/
function roundOne(val) {
  return Math.round(val * 10) / 10;
}

function classify(bmiNum) {
  return BMI_LEVELS.find(l => bmiNum < l.max) || BMI_LEVELS[BMI_LEVELS.length - 1];
}

/** BMI 值 → 进度条位置百分比 */
function bmiToPosition(bmiNum) {
  const pos = (bmiNum - BAR_MIN) / BAR_RANGE * 100;
  return Math.max(0, Math.min(100, pos));
}

Page({
  data: {
    height: DEFAULT_HEIGHT,
    weight: DEFAULT_WEIGHT,
    result: null,
    markerPosition: 0,
    barSegments: BAR_SEGMENTS,
    refItems: REF_ITEMS
  },

  onLoad() {
    this._calculate();
  },

  // ── 输入事件（身高/体重统一处理）──

  onFieldInput(e) {
    const field = e.currentTarget.dataset.field;
    const raw = e.detail.value;

    // 输入框为空时清空结果
    if (raw === '' || raw === undefined) {
      this.setData({ [field]: '', result: null });
      return;
    }

    const val = parseFloat(raw);
    if (isNaN(val) || val <= 0) return;

    this.setData({ [field]: roundOne(val) });
    this._calculate();
  },

  onFieldBlur(e) {
    // 失焦时修正非法值
    const field = e.currentTarget.dataset.field;
    const defaultVal = field === 'height' ? DEFAULT_HEIGHT : DEFAULT_WEIGHT;
    let val = parseFloat(this.data[field]);
    if (isNaN(val) || val <= 0) {
      this.setData({ [field]: defaultVal });
    }
    this._calculate();
  },

  // ── 步进按钮 ──

  onStep(e) {
    const { field, delta } = e.currentTarget.dataset;
    const defaultVal = field === 'height' ? DEFAULT_HEIGHT : DEFAULT_WEIGHT;
    const cur = parseFloat(this.data[field]) || defaultVal;
    const next = roundOne(cur + parseFloat(delta));
    if (next <= 0) return;
    this.setData({ [field]: next });
    this._calculate();
  },

  // ── 滑块拖动（bindchanging 实时更新）──

  onSliderChanging(e) {
    const field = e.currentTarget.dataset.field;
    const val = roundOne(e.detail.value);
    this.setData({ [field]: val });
    this._calculate();
  },

  onSliderChange(e) {
    // 松手时确保最终值同步（兜底）
    const field = e.currentTarget.dataset.field;
    const val = roundOne(e.detail.value);
    this.setData({ [field]: val });
    this._calculate();
  },

  // ── 重置 ──

  onReset() {
    this.setData({
      height: DEFAULT_HEIGHT,
      weight: DEFAULT_WEIGHT
    });
    this._calculate();
  },

  // ── 分享 ──

  onShareAppMessage() {
    const r = this.data.result;
    const title = r
      ? `我的BMI是${r.bmi}（${r.level}），来测测你的身材吧！`
      : '万能工具箱 - 身材评估BMI计算器';
    return { title, path: '/pages/bmi/bmi' };
  },

  onShareTimeline() {
    return {
      title: '身材评估BMI计算器 - 万能工具箱',
      query: 'from=timeline'
    };
  },

  // ── 核心计算 ──

  _calculate() {
    const { height, weight } = this.data;
    const h = parseFloat(height) / 100;  // cm → m
    const w = parseFloat(weight);

    if (!h || !w || h <= 0 || w <= 0) return;

    const bmiNum = w / (h * h);
    const bmi = bmiNum.toFixed(1);

    // 查表分级
    const info = classify(bmiNum);

    // 理想体重范围（BMI 18.5 ~ 23.9）
    const idealMin = (18.5 * h * h).toFixed(1);
    const idealMax = (23.9 * h * h).toFixed(1);
    const idealWeight = ((parseFloat(idealMin) + parseFloat(idealMax)) / 2).toFixed(1);

    // 体重差值
    const diff = roundOne(w - parseFloat(idealWeight));
    let diffText = '体重标准';
    if (diff > 0.05) {
      diffText = `超重 ${diff.toFixed(1)} kg`;
    } else if (diff < -0.05) {
      diffText = `偏轻 ${Math.abs(diff).toFixed(1)} kg`;
    }

    // 进度条标记位置（与色条段宽度使用同一坐标系）
    const markerPosition = bmiToPosition(bmiNum);

    this.setData({
      result: {
        bmi,
        level: info.level,
        color: info.color,
        icon: info.icon,
        advice: info.advice,
        idealWeight,
        idealMin,
        idealMax,
        diffText
      },
      markerPosition
    });
  }
});
