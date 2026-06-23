// pages/avatardecor/avatardecor.js
// 头像加装饰 — Canvas 2D 渲染

// 功能介绍
const FEATURES = [
  { icon: '🖼️', title: '边框装饰', desc: '多种风格边框：简约、双线、渐变、彩虹' },
  { icon: '😎', title: '贴纸点缀', desc: '丰富表情贴纸，9 个位置自由摆放' },
  { icon: '🎨', title: '滤镜特效', desc: '黑白、复古、暖色、冷色等多种色调' },
  { icon: '💾', title: '高清保存', desc: '500×500 Canvas 输出，保存到相册' }
];

// 形状选项
const SHAPES = [
  { label: '圆形', value: 'circle', icon: '⬤' },
  { label: '方形', value: 'square', icon: '◼' }
];

// 边框选项
const FRAMES = [
  { label: '无', value: 'none' },
  { label: '简约', value: 'simple', color: '#333333', width: 8 },
  { label: '金边', value: 'gold', color: '#F5A623', width: 10 },
  { label: '双线', value: 'double', color: '#1A2233', width: 6 },
  { label: '渐变', value: 'gradient' },
  { label: '彩虹', value: 'rainbow' }
];

// 贴纸选项
const STICKERS = [
  { label: '无', value: 'none' },
  { label: '⭐', value: 'star' },
  { label: '❤️', value: 'heart' },
  { label: '🌸', value: 'flower' },
  { label: '👑', value: 'crown' },
  { label: '🎀', value: 'bow' },
  { label: '✨', value: 'sparkle' },
  { label: '🔥', value: 'fire' }
];

// 贴纸位置
const STICKER_POSITIONS = [
  { label: '左上', value: 'tl' },
  { label: '顶部', value: 'tc' },
  { label: '右上', value: 'tr' },
  { label: '左侧', value: 'ml' },
  { label: '居中', value: 'mc' },
  { label: '右侧', value: 'mr' },
  { label: '左下', value: 'bl' },
  { label: '底部', value: 'bc' },
  { label: '右下', value: 'br' }
];

// 滤镜选项
const FILTERS = [
  { label: '原图', value: 'none' },
  { label: '黑白', value: 'grayscale' },
  { label: '复古', value: 'sepia' },
  { label: '暖色', value: 'warm' },
  { label: '冷色', value: 'cool' },
  { label: '高对比', value: 'contrast' }
];

// 输出尺寸
const OUTPUT_SIZE = 500;

// Tab 配置
const TABS = [
  { label: '边框', value: 'frame', icon: '🖼️' },
  { label: '贴纸', value: 'sticker', icon: '😎' },
  { label: '滤镜', value: 'filter', icon: '🎨' }
];

Page({
  data: {
    imageUrl: '',
    features: FEATURES,
    tabs: TABS,
    shapes: SHAPES,
    frames: FRAMES,
    stickers: STICKERS,
    stickerPositions: STICKER_POSITIONS,
    filters: FILTERS,
    tab: 'frame',
    shape: 'circle',
    activeFrame: 'none',
    activeSticker: 'none',
    stickerPos: 'br',
    activeFilter: 'none',
    stickerEmoji: '',
    frameLabel: '',
    filterLabel: '',
    // 画布尺寸
    canvasW: OUTPUT_SIZE,
    canvasH: OUTPUT_SIZE,
    // 状态
    rendering: false,
    resultUrl: ''
  },

  // ── 选择图片 ──
  onChoose() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: (res) => {
        this.setData({ imageUrl: res.tempFiles[0].tempFilePath, resultUrl: '' });
      }
    });
  },

  onChangeImage() {
    this.onChoose();
  },

  onTab(e) {
    this.setData({ tab: e.currentTarget.dataset.t });
  },

  // ── 形状 ──
  onShape(e) {
    this.setData({ shape: e.currentTarget.dataset.v, resultUrl: '' });
  },

  // ── 选择边框 ──
  onFrame(e) {
    const v = e.currentTarget.dataset.v;
    const labelMap = { none: '', simple: '简约', gold: '金边', double: '双线', gradient: '渐变', rainbow: '彩虹' };
    this.setData({ activeFrame: v, frameLabel: labelMap[v] || '', resultUrl: '' });
  },

  // ── 选择贴纸 ──
  onSticker(e) {
    const v = e.currentTarget.dataset.v;
    const emojiMap = { none: '', star: '⭐', heart: '❤️', flower: '🌸', crown: '👑', bow: '🎀', sparkle: '✨', fire: '🔥' };
    this.setData({ activeSticker: v, stickerEmoji: emojiMap[v] || '', resultUrl: '' });
  },

  // ── 贴纸位置 ──
  onStickerPos(e) {
    this.setData({ stickerPos: e.currentTarget.dataset.p, resultUrl: '' });
  },

  // ── 选择滤镜 ──
  onFilter(e) {
    const v = e.currentTarget.dataset.v;
    const labelMap = { none: '', grayscale: '黑白', sepia: '复古', warm: '暖色', cool: '冷色', contrast: '高对比' };
    this.setData({ activeFilter: v, filterLabel: labelMap[v] || '', resultUrl: '' });
  },

  // ── 像素级滤镜（兼容真机，不依赖 ctx.filter）──
  _applyPixelFilter(imageData, filter) {
    const d = imageData.data;
    const len = d.length;
    switch (filter) {
      case 'grayscale':
        for (let i = 0; i < len; i += 4) {
          const g = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
          d[i] = d[i + 1] = d[i + 2] = g;
        }
        break;
      case 'sepia':
        for (let i = 0; i < len; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          d[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
          d[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
          d[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
        }
        break;
      case 'warm':
        for (let i = 0; i < len; i += 4) {
          d[i] = Math.min(255, d[i] * 1.15);
          d[i + 1] = Math.min(255, d[i + 1] * 1.05);
          d[i + 2] = Math.max(0, d[i + 2] * 0.85);
        }
        break;
      case 'cool':
        for (let i = 0; i < len; i += 4) {
          d[i] = Math.max(0, d[i] * 0.85);
          d[i + 1] = Math.min(255, d[i + 1] * 1.05);
          d[i + 2] = Math.min(255, d[i + 2] * 1.2);
        }
        break;
      case 'contrast': {
        const f = 1.5;
        for (let i = 0; i < len; i += 4) {
          d[i] = Math.max(0, Math.min(255, (d[i] - 128) * f + 128));
          d[i + 1] = Math.max(0, Math.min(255, (d[i + 1] - 128) * f + 128));
          d[i + 2] = Math.max(0, Math.min(255, (d[i + 2] - 128) * f + 128));
        }
        break;
      }
    }
    return imageData;
  },

  // ── Canvas 渲染 ──
  async onRender() {
    const { imageUrl, activeFrame, activeSticker, activeFilter, shape, stickerPos } = this.data;
    if (!imageUrl) {
      wx.showToast({ title: '请先选择头像', icon: 'none' });
      return;
    }
    if (this._rendering) return;
    this._rendering = true;
    this.setData({ rendering: true });
    wx.showLoading({ title: '渲染中...' });

    try {
      const S = OUTPUT_SIZE;
      const half = S / 2;

      await new Promise(r => setTimeout(r, 100));

      const query = wx.createSelectorQuery();
      const canvasNode = await new Promise((resolve, reject) => {
        query.select('#av-canvas')
          .fields({ node: true, size: true })
          .exec((res) => {
            if (res[0] && res[0].node) resolve(res[0].node);
            else reject(new Error('Canvas 节点获取失败'));
          });
      });

      const ctx = canvasNode.getContext('2d');
      canvasNode.width = S;
      canvasNode.height = S;
      ctx.clearRect(0, 0, S, S);

      // 加载原图
      const img = canvasNode.createImage();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      // 计算裁剪区域（居中裁正方形）
      const iw = img.width;
      const ih = img.height;
      const minDim = Math.min(iw, ih);
      const sx = (iw - minDim) / 2;
      const sy = (ih - minDim) / 2;

      // ① 先绘制边框底色（在图片下层）
      this._drawFrameUnder(ctx, activeFrame, S, half, shape);

      // ② 裁剪形状 + 绘制图片
      ctx.save();
      if (shape === 'circle') {
        const r = half - 10;
        ctx.beginPath();
        ctx.arc(half, half, r, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      } else {
        // 圆角方形
        const pad = 10;
        const radius = 30;
        this._roundRect(ctx, pad, pad, S - pad * 2, S - pad * 2, radius);
        ctx.clip();
      }
      ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, S, S);
      ctx.restore();

      // ③ 应用滤镜（像素操作，兼容真机）
      if (activeFilter !== 'none') {
        try {
          const imageData = ctx.getImageData(0, 0, S, S);
          this._applyPixelFilter(imageData, activeFilter);
          ctx.putImageData(imageData, 0, 0);
        } catch (e) {
          console.warn('滤镜应用失败:', e.message);
        }
      }

      // ④ 绘制边框上层线条
      this._drawFrameOver(ctx, activeFrame, S, half, shape);

      // ⑤ 绘制贴纸
      this._drawSticker(ctx, activeSticker, stickerPos, S, half, shape);

      // 导出
      await new Promise(r => setTimeout(r, 50));
      const tempPath = await new Promise((resolve, reject) => {
        wx.canvasToTempFilePath({
          canvas: canvasNode,
          x: 0, y: 0,
          width: S, height: S,
          destWidth: S, destHeight: S,
          fileType: 'png',
          success: (res) => resolve(res.tempFilePath),
          fail: reject
        });
      });

      wx.hideLoading();
      wx.showToast({ title: '渲染完成', icon: 'success' });
      this.setData({ resultUrl: tempPath });

    } catch (e) {
      wx.hideLoading();
      console.error('头像渲染失败:', e);
      wx.showToast({ title: '渲染失败: ' + e.message, icon: 'none' });
    } finally {
      this._rendering = false;
      this.setData({ rendering: false });
    }
  },

  // ── 圆角矩形路径 ──
  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  // ── 获取形状路径函数 ──
  _shapePath(ctx, S, half, shape, shrink) {
    const s = shrink || 0;
    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(half, half, half - s, 0, Math.PI * 2);
    } else {
      const pad = s;
      const radius = 30;
      this._roundRect(ctx, pad, pad, S - pad * 2, S - pad * 2, radius);
    }
  },

  // ── 边框下层（渐变/彩虹底色，画在图片下面）──
  _drawFrameUnder(ctx, frame, S, half, shape) {
    if (frame !== 'gradient' && frame !== 'rainbow') return;

    ctx.save();
    ctx.lineWidth = 12;

    if (frame === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, S, S);
      grad.addColorStop(0, '#F5A623');
      grad.addColorStop(0.5, '#FF6B6B');
      grad.addColorStop(1, '#71A5FF');
      ctx.strokeStyle = grad;
    } else {
      // rainbow: 用 6 段弧模拟
      const colors = ['#FF0000', '#FF8800', '#FFFF00', '#00CC00', '#0088FF', '#8800FF'];
      if (shape === 'circle') {
        const segAngle = (Math.PI * 2) / colors.length;
        for (let i = 0; i < colors.length; i++) {
          ctx.beginPath();
          ctx.arc(half, half, half - 6, segAngle * i, segAngle * (i + 1));
          ctx.strokeStyle = colors[i];
          ctx.lineWidth = 12;
          ctx.lineCap = 'butt';
          ctx.stroke();
        }
        ctx.restore();
        return;
      } else {
        // 方形的彩虹边框用纯色渐变近似
        const grad = ctx.createLinearGradient(0, 0, S, S);
        grad.addColorStop(0, '#FF0000');
        grad.addColorStop(0.17, '#FF8800');
        grad.addColorStop(0.33, '#FFFF00');
        grad.addColorStop(0.5, '#00CC00');
        grad.addColorStop(0.67, '#0088FF');
        grad.addColorStop(0.83, '#8800FF');
        grad.addColorStop(1, '#FF0000');
        ctx.strokeStyle = grad;
      }
    }

    this._shapePath(ctx, S, half, shape, 6);
    ctx.stroke();
    ctx.restore();
  },

  // ── 边框上层（简约/金边/双线，画在图片上面）──
  _drawFrameOver(ctx, frame, S, half, shape) {
    if (frame === 'none' || frame === 'gradient' || frame === 'rainbow') return;
    const frameInfo = FRAMES.find(f => f.value === frame);

    ctx.save();

    switch (frame) {
      case 'simple': {
        this._shapePath(ctx, S, half, shape, 6);
        ctx.strokeStyle = frameInfo.color;
        ctx.lineWidth = frameInfo.width;
        ctx.stroke();
        break;
      }
      case 'gold': {
        this._shapePath(ctx, S, half, shape, 6);
        ctx.strokeStyle = '#F5A623';
        ctx.lineWidth = frameInfo.width;
        ctx.shadowColor = 'rgba(245, 166, 35, 0.4)';
        ctx.shadowBlur = 12;
        ctx.stroke();
        break;
      }
      case 'double': {
        this._shapePath(ctx, S, half, shape, 4);
        ctx.strokeStyle = frameInfo.color;
        ctx.lineWidth = frameInfo.width;
        ctx.stroke();
        // 内圈
        this._shapePath(ctx, S, half, shape, 18);
        ctx.strokeStyle = frameInfo.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  },

  // ── 贴纸坐标 ──
  _getStickerXY(pos, S, padding) {
    const p = padding;
    let x, y;
    // 水平
    const col = pos[1];
    if (col === 'l') x = p;
    else if (col === 'c') x = S / 2;
    else x = S - p;
    // 垂直
    const row = pos[0];
    if (row === 't') y = p;
    else if (row === 'm') y = S / 2;
    else y = S - p;
    return { x, y };
  },

  // ── 绘制贴纸 ──
  _drawSticker(ctx, sticker, pos, S, half, shape) {
    if (sticker === 'none') return;

    const emojiMap = {
      star: '⭐', heart: '❤️', flower: '🌸', crown: '👑',
      bow: '🎀', sparkle: '✨', fire: '🔥'
    };
    const emoji = emojiMap[sticker];
    if (!emoji) return;

    ctx.save();
    const size = Math.round(S * 0.2);
    ctx.font = `${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const padding = Math.round(S * 0.15);
    const { x, y } = this._getStickerXY(pos, S, padding);

    // 半透明圆底
    ctx.beginPath();
    ctx.arc(x, y, size * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fill();

    ctx.fillText(emoji, x, y);
    ctx.restore();
  },

  // ── 保存到相册 ──
  onSave() {
    const { resultUrl } = this.data;
    if (!resultUrl) return;
    wx.saveImageToPhotosAlbum({
      filePath: resultUrl,
      success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
      fail: (e) => {
        if (e.errMsg && e.errMsg.includes('auth deny')) {
          wx.showModal({
            title: '提示',
            content: '需要相册权限才能保存图片，请在设置中开启',
            confirmText: '去设置',
            success: (res) => { if (res.confirm) wx.openSetting(); }
          });
        } else {
          wx.showToast({ title: '保存失败', icon: 'none' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '头像加装饰 — 万能工具箱',
      path: '/pages/avatardecor/avatardecor',
      imageUrl: this.data.resultUrl || this.data.imageUrl || ''
    };
  }
});
