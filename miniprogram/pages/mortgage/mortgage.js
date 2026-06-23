// pages/mortgage/mortgage.js
// 房贷计算器 — 支持等额本息 / 等额本金

// ── 快捷选项 ──
const YEAR_OPTIONS = [5, 10, 15, 20, 25, 30];
const RATE_PRESETS = [
  { label: 'LPR 3.0%', value: '3.0' },
  { label: 'LPR 3.1%', value: '3.1' },
  { label: 'LPR 3.5%', value: '3.5' },
  { label: '公积金 2.85%', value: '2.85' }
];

// ── 格式化 ──
function fmtMoney(yuan) {
  return Math.round(yuan).toLocaleString();
}
function fmtWan(yuan) {
  const w = yuan / 10000;
  return w >= 1 ? w.toFixed(2) + '万' : yuan.toFixed(2) + '元';
}
function roundTwo(v) {
  return Math.round(v * 100) / 100;
}

// ── 等额本息计算 ──
function calcEqual(P, n, r) {
  const monthly = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  const totalPay = monthly * n;
  const totalInterest = totalPay - P;
  return {
    monthlyFirst: monthly,
    monthlyLast: monthly,
    monthlyDecrease: 0,
    totalPay,
    totalInterest
  };
}

// ── 等额本金计算 ──
function calcPrincipal(P, n, r) {
  const principalMonthly = P / n;
  const firstMonth = principalMonthly + P * r;
  const lastMonth = principalMonthly + (P - principalMonthly * (n - 1)) * r;
  const decrease = principalMonthly * r;
  const totalPay = (firstMonth + lastMonth) * n / 2;
  const totalInterest = totalPay - P;
  return {
    monthlyFirst: firstMonth,
    monthlyLast: lastMonth,
    monthlyDecrease: decrease,
    totalPay,
    totalInterest
  };
}

Page({
  data: {
    mode: 'equal',
    amount: '100',
    years: 30,
    rate: '3.1',
    yearOptions: YEAR_OPTIONS,
    ratePresets: RATE_PRESETS,
    result: null
  },

  onLoad() {
    this._calc();
  },

  // ── 还款方式切换 ──
  onMode(e) {
    this.setData({ mode: e.currentTarget.dataset.mode });
    this._calc();
  },

  // ── 贷款金额 ──
  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
    this._calc();
  },
  onAmountBlur(e) {
    const v = parseFloat(e.detail.value);
    if (!v || v <= 0) {
      this.setData({ amount: '100' });
    } else {
      this.setData({ amount: String(roundTwo(v)) });
    }
    this._calc();
  },

  // ── 贷款年限 ──
  onYearsSlider(e) {
    this.setData({ years: e.detail.value });
    this._calc();
  },
  onYearPick(e) {
    this.setData({ years: e.currentTarget.dataset.year });
    this._calc();
  },

  // ── 年利率 ──
  onRateInput(e) {
    this.setData({ rate: e.detail.value });
    this._calc();
  },
  onRateBlur(e) {
    const v = parseFloat(e.detail.value);
    if (!v || v <= 0) {
      this.setData({ rate: '3.1' });
    } else {
      this.setData({ rate: String(roundTwo(v)) });
    }
    this._calc();
  },
  onRatePreset(e) {
    this.setData({ rate: e.currentTarget.dataset.value });
    this._calc();
  },

  // ── 核心计算 ──
  _calc() {
    const amountWan = parseFloat(this.data.amount);
    const years = this.data.years;
    const ratePercent = parseFloat(this.data.rate);
    if (!amountWan || amountWan <= 0 || !years || !ratePercent || ratePercent <= 0) {
      this.setData({ result: null });
      return;
    }

    const P = amountWan * 10000;
    const n = years * 12;
    const r = ratePercent / 100 / 12;

    const calc = this.data.mode === 'equal' ? calcEqual : calcPrincipal;
    const res = calc(P, n, r);

    // 利息占比（用于可视化条）
    const interestRatio = res.totalInterest / res.totalPay * 100;
    const principalRatio = 100 - interestRatio;

    this.setData({
      result: {
        modeLabel: this.data.mode === 'equal' ? '等额本息' : '等额本金',
        monthlyFirst: fmtMoney(res.monthlyFirst),
        monthlyLast: fmtMoney(res.monthlyLast),
        monthlyDecrease: roundTwo(res.monthlyDecrease),
        totalPay: fmtWan(res.totalPay),
        totalInterest: fmtWan(res.totalInterest),
        principal: amountWan + '万',
        months: n,
        principalRatio: roundTwo(principalRatio),
        interestRatio: roundTwo(interestRatio),
        isPrincipal: this.data.mode === 'principal'
      }
    });
  },

  // ── 分享 ──
  onShareAppMessage() {
    const r = this.data.result;
    const title = r
      ? `房贷${this.data.amount}万/${this.data.years}年，月供${r.monthlyFirst}元`
      : '房贷计算器 — 轻松算月供';
    return { title, path: '/pages/mortgage/mortgage' };
  },
  onShareTimeline() {
    return { title: '房贷计算器 — 等额本息/等额本金一键算' };
  }
});
