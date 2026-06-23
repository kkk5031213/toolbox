// pages/flashlight/flashlight.js
// SOS手电筒 - 使用摄像头闪光灯

Page({
  data: {
    isOn: false,
    sosMode: false,
    keepOn: true,
    flashMode: 'off' // 'off' | 'torch'
  },

  onLoad() {
    this.cameraCtx = wx.createCameraContext();
  },

  onUnload() {
    this._turnOff();
  },

  onHide() {
    // 页面隐藏时关闭手电筒
    if (this.data.isOn) this._turnOff();
  },

  // 开关手电筒
  onToggle() {
    if (this.data.isOn) {
      this._turnOff();
    } else {
      this._turnOn();
    }
  },

  // SOS 模式切换
  onToggleSos() {
    const sosMode = !this.data.sosMode;
    this.setData({ sosMode });
    if (this.data.isOn) {
      if (sosMode) {
        this._startSos();
      } else {
        this._stopSos();
        // 恢复常亮模式
        this.setData({ flashMode: 'torch' });
      }
    }
  },

  // 屏幕常亮切换
  onToggleKeep() {
    const keepOn = !this.data.keepOn;
    this.setData({ keepOn });
    wx.setKeepScreenOn({ keepScreenOn: keepOn });
  },

  // 相机错误处理
  onCameraError(e) {
    console.error('相机错误:', e.detail);
    wx.showToast({
      title: '无法访问相机，请授权相机权限',
      icon: 'none',
      duration: 2000
    });
  },

  // ── 内部方法 ──

  _turnOn() {
    this.setData({
      isOn: true,
      flashMode: 'torch'
    });

    // 设置屏幕常亮
    if (this.data.keepOn) {
      wx.setKeepScreenOn({ keepScreenOn: true });
    }

    // 如果开启了 SOS 模式
    if (this.data.sosMode) {
      this._startSos();
    }
  },

  _turnOff() {
    this.setData({
      isOn: false,
      sosMode: false,
      flashMode: 'off'
    });

    wx.setKeepScreenOn({ keepScreenOn: false });
    this._stopSos();
  },

  _startSos() {
    // SOS: ... --- ... (三短三长三短)
    let step = 0;
    const pattern = [
      300, 200, 300, 200, 300, 200,  // 三短
      800, 200, 800, 200, 800, 200,  // 三长
      300, 200, 300, 200, 300, 1000  // 三短
    ];

    const self = this;
    const sos = () => {
      if (!self.data.sosMode || !self.data.isOn) return;

      // 切换闪光灯状态
      const flashOn = step % 2 === 0;
      self.setData({
        flashMode: flashOn ? 'torch' : 'off'
      });

      step = (step + 1) % pattern.length;
      const delay = pattern[step] || 300;
      self._sosTimer = setTimeout(sos, delay);
    };

    sos();
  },

  _stopSos() {
    if (this._sosTimer) {
      clearTimeout(this._sosTimer);
      this._sosTimer = null;
    }
  }
});
