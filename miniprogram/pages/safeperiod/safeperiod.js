// pages/safeperiod/safeperiod.js
Page({
  data: {
    cycle: 28,
    lastDate: '',
    result: null,
    weeks: ['日', '一', '二', '三', '四', '五', '六'],
    calendarDays: [],
    calendarTitle: '',
    currentMonth: 0,
    currentYear: 0
  },

  onLoad() {
    const now = new Date();
    this.setData({
      lastDate: now.toISOString().split('T')[0],
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth()
    });
    this._calc();
  },

  onCycleMinus() {
    if (this.data.cycle > 20) {
      this.setData({ cycle: this.data.cycle - 1 });
      this._calc();
    }
  },

  onCyclePlus() {
    if (this.data.cycle < 45) {
      this.setData({ cycle: this.data.cycle + 1 });
      this._calc();
    }
  },

  onCycleInput(e) {
    const v = parseInt(e.detail.value);
    if (v >= 20 && v <= 45) {
      this.setData({ cycle: v });
      this._calc();
    }
  },

  onDateChange(e) {
    const date = e.detail.value;
    const dateObj = new Date(date + 'T00:00:00');
    this.setData({
      lastDate: date,
      currentYear: dateObj.getFullYear(),
      currentMonth: dateObj.getMonth()
    });
    this._calc();
  },

  onPrevMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    this.setData({ currentYear, currentMonth });
    this._buildCalendar();
  },

  onNextMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    this.setData({ currentYear, currentMonth });
    this._buildCalendar();
  },

  _calc() {
    const { cycle, lastDate } = this.data;
    if (!lastDate || !cycle) return;

    const last = new Date(lastDate + 'T00:00:00');
    const nextPeriod = new Date(last);
    nextPeriod.setDate(nextPeriod.getDate() + cycle);

    const ovulationDay = new Date(nextPeriod);
    ovulationDay.setDate(ovulationDay.getDate() - 14);

    const ovStart = new Date(ovulationDay);
    ovStart.setDate(ovStart.getDate() - 5);
    const ovEnd = new Date(ovulationDay);
    ovEnd.setDate(ovEnd.getDate() + 4);

    const dangerStart = new Date(ovStart);
    dangerStart.setDate(dangerStart.getDate() - 2);
    const dangerEnd = new Date(ovEnd);
    dangerEnd.setDate(dangerEnd.getDate() + 2);

    // 经期（假设5天）
    const periodStart = new Date(last);
    const periodEnd = new Date(last);
    periodEnd.setDate(periodEnd.getDate() + 4);

    const fmt = d => (d.getMonth() + 1) + '月' + d.getDate() + '日';
    const range = (a, b) => fmt(a) + ' ~ ' + fmt(b);

    this.setData({
      result: {
        ovulationDay: fmt(ovulationDay),
        ovulationPeriod: range(ovStart, ovEnd),
        dangerPeriod: range(dangerStart, dangerEnd),
        safePeriod: fmt(new Date(periodEnd.getTime() + 86400000)) + ' ~ ' + fmt(new Date(dangerStart.getTime() - 86400000)),
        // 保存日期对象用于日历
        _periodStart: periodStart,
        _periodEnd: periodEnd,
        _ovStart: ovStart,
        _ovEnd: ovEnd,
        _ovDay: ovulationDay,
        _dangerStart: dangerStart,
        _dangerEnd: dangerEnd
      }
    });

    this._buildCalendar();
  },

  _buildCalendar() {
    const { currentYear, currentMonth, result } = this.data;
    if (!result) return;

    const today = new Date();
    const todayStr = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();

    // 获取月份第一天是星期几
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    // 获取月份天数
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const days = [];

    // 填充上月空白
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: '', type: 'empty', date: '' });
    }

    // 填充本月日期
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentYear, currentMonth, i);
      const dateStr = currentYear + '-' + (currentMonth + 1) + '-' + i;
      const isToday = dateStr === todayStr;

      let type = 'normal';
      let label = '';

      if (result._periodStart && date >= result._periodStart && date <= result._periodEnd) {
        type = 'period';
        label = '经';
      } else if (result._ovDay && date.toDateString() === result._ovDay.toDateString()) {
        type = 'ovulation';
        label = '排';
      } else if (result._ovStart && result._ovEnd && date >= result._ovStart && date <= result._ovEnd) {
        type = 'ovulation';
      } else if (result._dangerStart && result._dangerEnd && date >= result._dangerStart && date <= result._dangerEnd) {
        type = 'danger';
      } else if (result._periodEnd && result._dangerStart) {
        const safeStart = new Date(result._periodEnd.getTime() + 86400000);
        const safeEnd = new Date(result._dangerStart.getTime() - 86400000);
        if (date >= safeStart && date <= safeEnd) {
          type = 'safe';
        }
      }

      days.push({ day: i, type, date: dateStr, isToday, label });
    }

    const calendarTitle = currentYear + '年' + (currentMonth + 1) + '月';

    this.setData({ calendarDays: days, calendarTitle });
  }
});
