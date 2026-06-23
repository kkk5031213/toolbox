// pages/pomodoro/pomodoro.js
// 番茄专注计时器 - 增强版

// 鼓励语库
const QUOTES = {
  work: [
    '专注当下，成就未来 ',
    '每一分钟的努力都在积累 ',
    '保持专注，你可以的！ ',
    '深度工作，高效产出 ',
    '心无旁骛，全力以赴 ',
    '专注是最好的时间管理 ',
    '现在流的汗，是未来闪耀的光 ✨',
    '一分钟专注，一分钟成长 '
  ],
  break: [
    '休息是为了更好地出发 ☕',
    '放松一下，补充能量 ',
    '喝杯水，伸个懒腰 ‍♀️',
    '短暂休息，满血复活 ',
    '劳逸结合，效率更高 '
  ],
  complete: [
    '太棒了！全部完成！ ',
    '今日份的努力已达标！ ',
    '你是最棒的！ ',
    '完美收官，明天继续！ '
  ]
};

Page({
  data: {
    // 计时状态
    minutes: '25',
    seconds: '00',
    running: false,
    totalSeconds: 1500,
    remainingSeconds: 1500,
    mode: 'work',

    // 进度
    progress: 0,
    progressDeg: 0,
    progressDash: 0,

    // 番茄计数
    completedPomos: 0,
    targetPomos: 4,

    // 设置
    workMinutes: 25,
    breakMinutes: 5,

    // 状态文字
    statusText: '准备开始',
    quote: QUOTES.work[0]
  },

  onLoad() {
    this._timer = null;
    this._hideTimestamp = 0;
    this._updateDisplay();
    this._updateQuote();
  },

  onUnload() {
    this._clearTimer();
  },

  onHide() {
    // 切后台时记录时间戳，用于回到前台后校正计时偏差
    if (this.data.running) {
      this._hideTimestamp = Date.now();
    }
  },

  onShow() {
    // 回前台后校正计时（后台 setInterval 被系统节流，直接累加会不准）
    if (this.data.running && this._hideTimestamp) {
      const elapsed = Math.floor((Date.now() - this._hideTimestamp) / 1000);
      if (elapsed > 0) {
        const remaining = this.data.remainingSeconds - elapsed;
        if (remaining <= 0) {
          // 后台期间已结束当前阶段
          this._hideTimestamp = 0;
          this._clearTimer();
          this._completePhase();
          return;
        }
        const total = this.data.totalSeconds;
        const progress = ((total - remaining) / total) * 100;
        this.setData({
          remainingSeconds: remaining,
          progress,
          progressDash: (progress / 100) * 999
        });
        this._updateDisplay();
      }
      this._hideTimestamp = 0;
    }
  },

  // 开始/暂停
  onToggle() {
    if (this.data.running) {
      this._pause();
    } else {
      this._start();
    }
  },

  // 重置 - 从头开始
  onReset() {
    this._clearTimer();
    this.setData({
      completedPomos: 0,
      mode: 'work',
      running: false
    });
    this._resetPhase();
    wx.showToast({ title: '已重置', icon: 'none' });
  },

  // 设置变更 - 输入
  onWorkInput(e) {
    let val = parseInt(e.detail.value) || 25;
    val = Math.max(1, Math.min(120, val));
    this.setData({ workMinutes: val });
    if (this.data.mode === 'work' && !this.data.running) {
      const total = val * 60;
      this.setData({ totalSeconds: total, remainingSeconds: total });
      this._updateDisplay();
    }
  },

  onBreakInput(e) {
    let val = parseInt(e.detail.value) || 5;
    val = Math.max(1, Math.min(60, val));
    this.setData({ breakMinutes: val });
    if (this.data.mode === 'break' && !this.data.running) {
      const total = val * 60;
      this.setData({ totalSeconds: total, remainingSeconds: total });
      this._updateDisplay();
    }
  },

  onTargetInput(e) {
    let val = parseInt(e.detail.value) || 4;
    val = Math.max(1, Math.min(12, val));
    this.setData({ targetPomos: val });
  },

  // 步进器
  onWorkMinus() {
    if (this.data.workMinutes > 1) {
      this.setData({ workMinutes: this.data.workMinutes - 1 });
      this._updateIfIdle('work');
    }
  },

  onWorkPlus() {
    if (this.data.workMinutes < 120) {
      this.setData({ workMinutes: this.data.workMinutes + 1 });
      this._updateIfIdle('work');
    }
  },

  onBreakMinus() {
    if (this.data.breakMinutes > 1) {
      this.setData({ breakMinutes: this.data.breakMinutes - 1 });
      this._updateIfIdle('break');
    }
  },

  onBreakPlus() {
    if (this.data.breakMinutes < 60) {
      this.setData({ breakMinutes: this.data.breakMinutes + 1 });
      this._updateIfIdle('break');
    }
  },

  onTargetMinus() {
    if (this.data.targetPomos > 1) {
      this.setData({ targetPomos: this.data.targetPomos - 1 });
    }
  },

  onTargetPlus() {
    if (this.data.targetPomos < 12) {
      this.setData({ targetPomos: this.data.targetPomos + 1 });
    }
  },

  // ── 内部方法 ──

  _updateIfIdle(mode) {
    if (this.data.mode === mode && !this.data.running) {
      const total = (mode === 'work' ? this.data.workMinutes : this.data.breakMinutes) * 60;
      this.setData({ totalSeconds: total, remainingSeconds: total });
      this._updateDisplay();
    }
  },

  _start() {
    this.setData({
      running: true,
      statusText: this.data.mode === 'work' ? '专注中...' : '休息中...'
    });
    this._updateQuote();

    const timer = setInterval(() => {
      let remaining = this.data.remainingSeconds - 1;

      if (remaining <= 0) {
        this._clearTimer();
        this._completePhase();
        return;
      }

      const total = this.data.totalSeconds;
      const progress = ((total - remaining) / total) * 100;
      const progressDash = (progress / 100) * 999;

      this.setData({
        remainingSeconds: remaining,
        progress,
        progressDash
      });
      this._updateDisplay();
    }, 1000);

    this._timer = timer;
  },

  _pause() {
    this._clearTimer();
    this.setData({
      running: false,
      statusText: '已暂停'
    });
  },

  _completePhase() {
    this.setData({ running: false });
    wx.vibrateShort({ type: 'heavy' });

    if (this.data.mode === 'work') {
      const completed = this.data.completedPomos + 1;
      this.setData({ completedPomos: completed });

      if (completed >= this.data.targetPomos) {
        // 全部完成
        const quote = QUOTES.complete[Math.floor(Math.random() * QUOTES.complete.length)];
        wx.showToast({ title: '所有番茄完成！', icon: 'success' });
        this.setData({
          mode: 'work',
          statusText: '全部完成',
          quote: quote
        });
        this._resetPhase();
        return;
      }

      // 切换到休息
      wx.showToast({ title: '休息一下吧', icon: 'success' });
      this.setData({ mode: 'break' });
      this._updateQuote();
    } else {
      // 休息完成，切换到工作
      wx.showToast({ title: '开始下一个番茄', icon: 'success' });
      this.setData({ mode: 'work' });
      this._updateQuote();
    }

    this._resetPhase();
  },

  _resetPhase() {
    const total = this.data.mode === 'work'
      ? this.data.workMinutes * 60
      : this.data.breakMinutes * 60;

    this.setData({
      totalSeconds: total,
      remainingSeconds: total,
      progress: 0,
      progressDash: 0,
      statusText: this.data.mode === 'work' ? '准备开始' : '准备休息'
    });
    this._updateDisplay();
  },

  _clearTimer() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  },

  _updateDisplay() {
    const s = this.data.remainingSeconds;
    this.setData({
      minutes: String(Math.floor(s / 60)).padStart(2, '0'),
      seconds: String(s % 60).padStart(2, '0')
    });
  },

  _updateQuote() {
    const quotes = QUOTES[this.data.mode] || QUOTES.work;
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    this.setData({ quote });
  }
});
