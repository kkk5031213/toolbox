// pages/datecalc/datecalc.js
// 日期计算 - 日期差 / 日期加减

Page({
  data: {
    mode: 'diff', // 'diff' | 'add'
    startDate: '',
    endDate: '',
    addDays: '',
    result: null
  },

  onLoad() {
    const today = new Date().toISOString().split('T')[0];
    this.setData({ startDate: today, endDate: today });
  },

  onModeChange(e) {
    this.setData({ mode: e.currentTarget.dataset.mode, result: null });
  },

  onStartDateChange(e) {
    this.setData({ startDate: e.detail.value });
  },

  onEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
  },

  onAddDaysChange(e) {
    this.setData({ addDays: e.detail.value });
  },

  onSetToday() {
    const today = new Date().toISOString().split('T')[0];
    this.setData({ startDate: today, endDate: today });
  },

  onCalculate() {
    if (this.data.mode === 'diff') {
      this._calcDiff();
    } else {
      this._calcAdd();
    }
  },

  _calcDiff() {
    const start = new Date(this.data.startDate + 'T00:00:00');
    const end = new Date(this.data.endDate + 'T00:00:00');
    const diffMs = Math.abs(end - start);
    const days = Math.floor(diffMs / 86400000);
    const weeks = Math.floor(days / 7);
    const weekRemain = days % 7;

    // 计算工作日
    let workdays = 0;
    const earlier = start < end ? start : end;
    const later = start < end ? end : start;
    for (let d = new Date(earlier); d < later; d.setDate(d.getDate() + 1)) {
      const day = d.getDay();
      if (day !== 0 && day !== 6) workdays++;
    }

    // 计算自然月
    const monthDiff = (later.getFullYear() - earlier.getFullYear()) * 12
      + (later.getMonth() - earlier.getMonth());

    this.setData({
      result: {
        days,
        weeks: weeks + '周' + weekRemain + '天',
        workdays: workdays + '天',
        months: monthDiff + '个月'
      }
    });
  },

  _calcAdd() {
    const days = parseInt(this.data.addDays);
    if (isNaN(days)) {
      wx.showToast({ title: '请输入天数', icon: 'none' });
      return;
    }

    const base = new Date(this.data.startDate + 'T00:00:00');
    base.setDate(base.getDate() + days);

    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const dateStr = base.getFullYear() + '-' +
      String(base.getMonth() + 1).padStart(2, '0') + '-' +
      String(base.getDate()).padStart(2, '0');

    this.setData({
      result: {
        date: dateStr,
        weekday: weekdays[base.getDay()]
      }
    });
  }
});