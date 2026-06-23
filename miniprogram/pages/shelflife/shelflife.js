// pages/shelflife/shelflife.js
Page({
  data: {
    prodDate: '',
    shelfDays: 90,
    unitIndex: 0,
    units: ['天', '月', '年'],
    result: null
  },

  onLoad() {
    this.setData({ prodDate: new Date().toISOString().split('T')[0] });
    this._calc();
  },

  onDateChange(e) {
    this.setData({ prodDate: e.detail.value });
    this._calc();
  },

  onDaysChange(e) {
    this.setData({ shelfDays: parseInt(e.detail.value) || 0 });
    this._calc();
  },

  onUnitChange(e) {
    // 修复：确保 unitIndex 是数字类型
    this.setData({ unitIndex: parseInt(e.detail.value) });
    this._calc();
  },

  _calc() {
    const { prodDate, shelfDays, unitIndex } = this.data;
    if (!prodDate || !shelfDays) return;

    const start = new Date(prodDate + 'T00:00:00');
    const expire = new Date(start);

    // 根据单位计算到期日期
    if (unitIndex === 0) {
      // 天
      expire.setDate(expire.getDate() + shelfDays);
    } else if (unitIndex === 1) {
      // 月
      expire.setMonth(expire.getMonth() + shelfDays);
    } else {
      // 年
      expire.setFullYear(expire.getFullYear() + shelfDays);
    }

    const now = new Date();
    const daysLeft = Math.ceil((expire - now) / 86400000);

    // 状态判断
    let statusClass = 'fresh';
    let statusText = '';
    let statusIcon = '';

    if (daysLeft < 0) {
      statusClass = 'expired';
      statusIcon = '❌';
      statusText = '已过期 ' + Math.abs(daysLeft) + ' 天';
    } else if (daysLeft <= 7) {
      statusClass = 'warning';
      statusIcon = '⚠️';
      statusText = '临期 — 仅剩' + daysLeft + '天';
    } else {
      statusClass = 'fresh';
      statusIcon = '✅';
      statusText = '新鲜 — 距离到期还有' + daysLeft + '天';
    }

    // 格式化到期日期
    const fmt = expire.getFullYear() + '-' + 
                String(expire.getMonth() + 1).padStart(2, '0') + '-' + 
                String(expire.getDate()).padStart(2, '0');

    this.setData({
      result: {
        expireDate: fmt,
        daysLeft: Math.max(0, daysLeft),
        statusClass,
        statusText,
        statusIcon
      }
    });
  }
});
