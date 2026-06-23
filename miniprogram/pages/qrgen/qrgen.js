// pages/qrgen/qrgen.js
// 二维码生成 — Canvas 2D 渲染
const QR = require('../../utils/qrcode-lib');

// 功能介绍
const FEATURES = [
  { icon: '📝', title: '文本/网址', desc: '支持输入任意文本或 URL 生成二维码' },
  { icon: '🛡️', title: '纠错等级', desc: 'L/M/Q/H 四级纠错，损坏也能扫描' },
  { icon: '🎨', title: '自定义颜色', desc: '前景色和背景色自由搭配' },
  { icon: '💾', title: '高清保存', desc: 'Canvas 渲染输出，保存到手机相册' }
];

// 纠错等级选项
const EC_OPTIONS = [
  { label: 'L (7%)', value: 'L', desc: '低纠错，容量最大' },
  { label: 'M (15%)', value: 'M', desc: '中等，推荐' },
  { label: 'Q (25%)', value: 'Q', desc: '较高纠错' },
  { label: 'H (30%)', value: 'H', desc: '最高纠错' }
];

// 尺寸选项
const SIZE_OPTIONS = [
  { label: '小', value: 300 },
  { label: '中', value: 500 },
  { label: '大', value: 800 }
];

// 前景色选项
const FG_COLORS = [
  { label: '黑色', value: '#000000' },
  { label: '深蓝', value: '#1A2233' },
  { label: '红色', value: '#CC0000' },
  { label: '蓝色', value: '#0066CC' },
  { label: '绿色', value: '#006633' },
  { label: '紫色', value: '#660099' }
];

// 背景色选项
const BG_COLORS = [
  { label: '白色', value: '#FFFFFF' },
  { label: '米色', value: '#FFF8E7' },
  { label: '浅灰', value: '#F0F0F0' },
  { label: '浅蓝', value: '#E8F4FF' },
  { label: '浅绿', value: '#E8FFE8' },
  { label: '透明', value: '' }
];

Page({
  data: {
    content: '',
    features: FEATURES,
    ecOptions: EC_OPTIONS,
    sizeOptions: SIZE_OPTIONS,
    fgColors: FG_COLORS,
    bgColors: BG_COLORS,
    ecLevel: 'M',
    qrSize: 500,
    fgColor: '#000000',
    bgColor: '#FFFFFF',
    canvasW: 1,
    canvasH: 1,
    generated: false,
    resultUrl: '',
    resultSize: ''
  },

  onShareAppMessage() {
    return { title: '二维码生成器 - 免费生成高清二维码', path: '/pages/qrgen/qrgen' };
  },

  // ── 输入内容 ──
  onInput(e) {
    this.setData({ content: e.detail.value, generated: false, resultUrl: '' });
  },

  // ── 选择纠错等级 ──
  onEC(e) {
    this.setData({ ecLevel: e.currentTarget.dataset.v, generated: false, resultUrl: '' });
  },

  // ── 选择尺寸 ──
  onSize(e) {
    this.setData({ qrSize: Number(e.currentTarget.dataset.v), generated: false, resultUrl: '' });
  },

  // ── 选择前景色 ──
  onFG(e) {
    this.setData({ fgColor: e.currentTarget.dataset.v, generated: false, resultUrl: '' });
  },

  // ── 选择背景色 ──
  onBG(e) {
    this.setData({ bgColor: e.currentTarget.dataset.v, generated: false, resultUrl: '' });
  },

  // ── 生成二维码 ──
  async onGenerate() {
    const { content, ecLevel, qrSize, fgColor, bgColor } = this.data;
    if (!content.trim()) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '生成中...' });
    try {
      // 生成 QR 矩阵
      const qr = QR.generate(content.trim(), ecLevel);
      const modules = qr.modules;
      const modCount = qr.size;

      // 计算模块尺寸（确保整数像素对齐，4 模块静默区）
      const quietZone = 4; // QR 标准要求 4 模块白色边距
      const moduleSize = Math.floor(qrSize / (modCount + quietZone * 2));
      const actualSize = moduleSize * (modCount + quietZone * 2);
      const padding = moduleSize * quietZone;

      // 设置画布尺寸
      this.setData({ canvasW: actualSize, canvasH: actualSize });
      await new Promise(r => setTimeout(r, 100));

      // 获取 canvas
      const query = this.createSelectorQuery();
      query.select('#qr-canvas').fields({ node: true, size: true }).exec(async (res) => {
        if (!res[0] || !res[0].node) {
          wx.hideLoading();
          wx.showToast({ title: '画布初始化失败', icon: 'none' });
          return;
        }

        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        canvas.width = actualSize;
        canvas.height = actualSize;

        // 绘制背景
        if (bgColor) {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, actualSize, actualSize);
        } else {
          ctx.clearRect(0, 0, actualSize, actualSize);
        }

        // 绘制模块
        ctx.fillStyle = fgColor;
        for (let r = 0; r < modCount; r++) {
          for (let c = 0; c < modCount; c++) {
            if (modules[r][c]) {
              const x = padding + c * moduleSize;
              const y = padding + r * moduleSize;
              // 圆角模块（小码保持方角，大码微圆角）
              const radius = moduleSize >= 10 ? Math.max(1, Math.floor(moduleSize * 0.1)) : 0;
              this._roundRect(ctx, x, y, moduleSize, moduleSize, radius);
              ctx.fill();
            }
          }
        }

        // 导出
        wx.canvasToTempFilePath({
          canvas,
          fileType: 'png',
          quality: 1,
          success: async (tmpRes) => {
            const url = tmpRes.tempFilePath;
            let sizeStr = '';
            try {
              const info = await new Promise((resolve, reject) => {
                wx.getFileSystemManager().getFileInfo({
                  filePath: url,
                  success: resolve,
                  fail: reject
                });
              });
              sizeStr = info.size > 1024 * 1024
                ? (info.size / 1024 / 1024).toFixed(1) + ' MB'
                : Math.ceil(info.size / 1024) + ' KB';
            } catch (e) { /* ignore */ }

            this.setData({
              generated: true,
              resultUrl: url,
              resultSize: sizeStr,
              qrVersion: Math.floor((modCount - 17) / 4),
              qrModCount: modCount
            });
            wx.hideLoading();
            wx.showToast({ title: '生成成功', icon: 'success' });
          },
          fail: () => {
            wx.hideLoading();
            wx.showToast({ title: '导出失败', icon: 'none' });
          }
        });
      });
    } catch (e) {
      wx.hideLoading();
      console.error('QR 生成失败:', e);
      wx.showToast({ title: '生成失败: ' + (e.message || '内容过长'), icon: 'none' });
    }
  },

  // ── 圆角矩形路径 ──
  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  },

  // ── 保存到相册 ──
  async onSave() {
    if (!this.data.resultUrl) {
      wx.showToast({ title: '请先生成二维码', icon: 'none' });
      return;
    }
    try {
      const setting = await new Promise(resolve => {
        wx.getSetting({ success: resolve });
      });
      if (!setting.authSetting['scope.writePhotosAlbum']) {
        try {
          await new Promise((resolve, reject) => {
            wx.authorize({ scope: 'scope.writePhotosAlbum', success: resolve, fail: reject });
          });
        } catch (e) {
          wx.showModal({
            title: '需要权限',
            content: '请在设置中开启"保存到相册"权限',
            confirmText: '去设置',
            success: (res) => { if (res.confirm) wx.openSetting(); }
          });
          return;
        }
      }
      wx.saveImageToPhotosAlbum({
        filePath: this.data.resultUrl,
        success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
        fail: () => wx.showToast({ title: '保存失败', icon: 'none' })
      });
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  // ── 清空 ──
  onClear() {
    this.setData({
      content: '',
      generated: false,
      resultUrl: '',
      resultSize: ''
    });
  }
});
