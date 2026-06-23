// pages/colorpicker/colorpicker.js
// 图片取色器 — Canvas 2D 像素级取色

// 功能介绍
const FEATURES = [
  { icon: '🖼️', title: '图片取色', desc: '上传任意图片，点击即可提取颜色' },
  { icon: '🔍', title: '放大镜', desc: '触摸时显示放大视图，精确定位像素' },
  { icon: '🎨', title: '多格式', desc: '支持 HEX、RGB、HSL 三种颜色格式' },
  { icon: '📋', title: '一键复制', desc: '点击即可复制颜色值到剪贴板' }
];

Page({
  data: {
    features: FEATURES,
    imageUrl: '',
    // 画布
    canvasW: 1,
    canvasH: 1,
    imgW: 0,
    imgH: 0,
    // 取色
    picked: false,
    r: 113, g: 165, b: 255,
    hex: '#71A5FF',
    hsl: '218°, 100%, 72%',
    // 放大镜
    showMag: false,
    magX: 0, magY: 0,
    // 触摸位置（显示十字准星）
    touchX: -1, touchY: -1,
    // 历史取色
    history: [],
    // 手动模式
    manualMode: false
  },

  // ── 选择图片 ──
  onChoose() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath;
        this.setData({ imageUrl: path, picked: false, touchX: -1, touchY: -1, history: [] });
        this._loadImage(path);
      }
    });
  },

  // ── 更换图片 ──
  onChange() {
    this.onChoose();
  },

  // ── 加载图片到 Canvas ──
  _loadImage(path) {
    wx.getImageInfo({
      src: path,
      success: (info) => {
        // 限制显示尺寸
        const maxW = 350; // 页面宽度约 350px
        const scale = Math.min(1, maxW / info.width);
        const dispW = Math.floor(info.width * scale);
        const dispH = Math.floor(info.height * scale);

        this._imgW = info.width;
        this._imgH = info.height;
        this._scale = scale;

        this.setData({
          canvasW: dispW,
          canvasH: dispH,
          imgW: info.width,
          imgH: info.height
        });

        // 等 setData 渲染完 canvas
        setTimeout(() => {
          const query = wx.createSelectorQuery();
          query.select('#cp-canvas').fields({ node: true, size: true }).exec((res) => {
            if (!res || !res[0] || !res[0].node) return;
            const canvas = res[0].node;
            this._canvas = canvas;
            const ctx = canvas.getContext('2d');

            // 设置 canvas 像素尺寸 = 显示尺寸（1:1 像素对齐，方便取色）
            canvas.width = dispW;
            canvas.height = dispH;

            // 加载图片
            const img = canvas.createImage();
            img.onload = () => {
              ctx.drawImage(img, 0, 0, dispW, dispH);
              this._imgData = ctx.getImageData(0, 0, dispW, dispH);
            };
            img.src = path;
          });
        }, 150);
      }
    });
  },

  // ── 触摸取色 ──
  onTouchStart(e) {
    if (!this._imgData) return;
    this._pickColor(e);
  },

  onTouchMove(e) {
    if (!this._imgData) return;
    this._pickColor(e);
  },

  onTouchEnd() {
    this.setData({ showMag: false });
  },

  _pickColor(e) {
    const touch = e.touches[0];
    const x = Math.floor(touch.x);
    const y = Math.floor(touch.y);
    const w = this.data.canvasW;
    const h = this.data.canvasH;

    if (x < 0 || y < 0 || x >= w || y >= h) return;

    const idx = (y * w + x) * 4;
    const data = this._imgData.data;
    const r = data[idx], g = data[idx + 1], b = data[idx + 2];

    const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0').toUpperCase()).join('');
    const hsl = this._rgbToHsl(r, g, b);

    // 添加到历史（去重）
    let history = this.data.history.slice();
    history = history.filter(c => c.hex !== hex);
    history.unshift({ hex, r, g, b });
    if (history.length > 8) history = history.slice(0, 8);

    this.setData({
      picked: true,
      r, g, b, hex, hsl,
      touchX: x, touchY: y,
      showMag: true,
      magX: touch.x,
      magY: touch.y,
      history,
      manualMode: false
    });
  },

  // ── RGB 滑块 ──
  onR(e) { this._manualUpdate(e.detail.value, this.data.g, this.data.b); },
  onG(e) { this._manualUpdate(this.data.r, e.detail.value, this.data.b); },
  onB(e) { this._manualUpdate(this.data.r, this.data.g, e.detail.value); },

  _manualUpdate(r, g, b) {
    r = Math.round(r); g = Math.round(g); b = Math.round(b);
    const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0').toUpperCase()).join('');
    const hsl = this._rgbToHsl(r, g, b);
    this.setData({ r, g, b, hex, hsl, picked: true, manualMode: true });
  },

  // ── 从历史记录选择 ──
  onHistory(e) {
    const idx = e.currentTarget.dataset.idx;
    const c = this.data.history[idx];
    if (!c) return;
    const hsl = this._rgbToHsl(c.r, c.g, c.b);
    this.setData({ r: c.r, g: c.g, b: c.b, hex: c.hex, hsl, picked: true });
  },

  // ── 复制颜色 ──
  onCopyHex() {
    wx.setClipboardData({
      data: this.data.hex,
      success: () => wx.showToast({ title: '已复制 ' + this.data.hex, icon: 'none' })
    });
  },

  onCopyRgb() {
    const { r, g, b } = this.data;
    const txt = `rgb(${r}, ${g}, ${b})`;
    wx.setClipboardData({
      data: txt,
      success: () => wx.showToast({ title: '已复制 ' + txt, icon: 'none' })
    });
  },

  // ── RGB→HSL ──
  _rgbToHsl(r, g, b) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 510;
    let s = 0, h = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (510 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return Math.round(h) + '°, ' + Math.round(s * 100) + '%, ' + Math.round(l * 100) + '%';
  },

  onShareAppMessage() {
    return { title: '图片取色器 - 从图片提取任意颜色', path: '/pages/colorpicker/colorpicker' };
  }
});
