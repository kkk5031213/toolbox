// pages/countdown/countdown.js
// 节日倒计时 - 2026年节假日数据

Page({
  data: {
    currentDateTime: '',
    currentDate: '',
    weekDay: '',
    holidays: []
  },

  onLoad() {
    this._updateTime();
    // 每秒更新时间
    this._timer = setInterval(() => {
      this._updateTime();
    }, 1000);
    this._loadHolidays();
  },

  onUnload() {
    if (this._timer) {
      clearInterval(this._timer);
    }
  },

  _updateTime() {
    const now = new Date();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    this.setData({
      currentDateTime: `${hours}:${minutes}:${seconds}`,
      currentDate: `${year}年${month}月${day}日`,
      weekDay: weekDays[now.getDay()]
    });
  },

  _loadHolidays() {
    const now = new Date();
    const year = now.getFullYear();
    
    // 2026年节假日（公历日期）
    const holidaysData = [
      // 传统节日
      { name: '春节', icon: ' ', dates: { 2026: '2026-02-17', 2027: '2027-02-06' } },
      { name: '元宵节', icon: ' ', dates: { 2026: '2026-03-03', 2027: '2027-02-20' } },
      { name: '清明节', icon: ' ', dates: { 2026: '2026-04-05', 2027: '2027-04-05' } },
      { name: '端午节', icon: ' ', dates: { 2026: '2026-06-19', 2027: '2027-06-08' } },
      { name: '七夕节', icon: ' ', dates: { 2026: '2026-08-19', 2027: '2027-08-08' } },
      { name: '中秋节', icon: ' ', dates: { 2026: '2026-09-26', 2027: '2027-09-15' } },
      
      // 法定假日
      { name: '元旦', icon: ' ', dates: { 2026: '2026-01-01', 2027: '2027-01-01' } },
      { name: '劳动节', icon: ' ', dates: { 2026: '2026-05-01', 2027: '2027-05-01' } },
      { name: '国庆节', icon: ' ', dates: { 2026: '2026-10-01', 2027: '2027-10-01' } },
      
      // 其他节日
      { name: '情人节', icon: ' ', dates: { 2026: '2026-02-14', 2027: '2027-02-14' } },
      { name: '妇女节', icon: ' ', dates: { 2026: '2026-03-08', 2027: '2027-03-08' } },
      { name: '母亲节', icon: ' ', dates: { 2026: '2026-05-10', 2027: '2027-05-09' } },
      { name: '父亲节', icon: ' ', dates: { 2026: '2026-06-21', 2027: '2027-06-20' } },
      { name: '教师节', icon: ' ', dates: { 2026: '2026-09-10', 2027: '2027-09-10' } },
      { name: '圣诞节', icon: ' ', dates: { 2026: '2026-12-25', 2027: '2027-12-25' } }
    ];

    // 计算倒计时
    const holidays = holidaysData.map(h => {
      let targetDate = h.dates[year] || h.dates[2026];
      let target = new Date(targetDate + 'T00:00:00');
      let targetYear = year;
      
      // 如果今年的已过，显示明年的
      if (target < now) {
        targetYear = year + 1;
        targetDate = h.dates[year + 1] || h.dates[2027];
        target = new Date(targetDate + 'T00:00:00');
      }

      const diffMs = target - now;
      const daysLeft = Math.ceil(diffMs / 86400000);
      const hoursLeft = Math.ceil(diffMs / 3600000);
      const minutesLeft = Math.ceil(diffMs / 60000);

      return {
        name: h.name,
        icon: h.icon,
        date: targetDate,
        year: targetYear,
        daysLeft: daysLeft,
        hoursLeft: hoursLeft,
        minutesLeft: minutesLeft,
        isToday: daysLeft === 0,
        isPast: false
      };
    });

    // 按天数排序
    holidays.sort((a, b) => a.daysLeft - b.daysLeft);

    this.setData({ holidays });
  }
});
