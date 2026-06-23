// pages/watermark/watermark.js
// 图片加水印 — Canvas 2D 渲染

// 功能介绍
const FEATURES = [
  { icon: '💧', title: '文字水印', desc: '自定义水印文字、字体大小和颜色' },
  { icon: '🔄', title: '平铺模式', desc: '支持单个或全图平铺水印覆盖' },
  { icon: '🎨', title: '自由调节', desc: '透明度、旋转角度、位置精确控制' },
  { icon: '💾', title: '高清输出', desc: 'Canvas 2D 原图尺寸渲染，保存到相册' }
];

// 水印颜色选项
const WM_COLORS = [
  { label: '白色', value: '#FFFFFF' },
  { label: '黑色', value: '#000000' },
  { label: '灰色', value: '#999999' },
  { label: '红色', value: '#FF4444' },
  { label: '蓝色', value: '#4488FF' }
];

// 水印位置（9 宫格）
const POS_OPTIONS = [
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

Page({
  data: {
    imageUrl: '',
    features: FEATURES,
    wmColors: WM_COLORS,
    posOptions: POS_OPTIONS,
    // 水印设置
    text: '万能工具箱',
    wmColor: '#FFFFFF',
    opacity: 40,
    fontSize: 36,
    rotation: -15,
    pos: 'br',
    tiling: false,     // 是否平铺
    tileGap: 80,       // 平铺间距
    // 画布尺寸（页面 canvas 绑定）
    canvasW: 1,
    canvasH: 1,
    // 状态
    rendering: false,
    resultUrl: '',
    resultSize: ''
  },

  // ── 选择图片 ──
  onChoose() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        this.setData({ imageUrl: res.tempFiles[0].tempFilePath, resultUrl: '' });
        this._loadImageInfo();
      }
    });
  },

  // ── 获取图片尺寸 ──
  _loadImageInfo() {
    wx.getImageInfo({
      src: this.data.imageUrl,
      success: (info) => {
        this._imgWidth = info.width;
        this._imgHeight = info.height;
        this.setData({
          canvasW: info.width,
          canvasH: info.height
        });
      }
    });
  },

  // ── 更换图片 ──
  onChangeImage() {
    this.onChoose();
  },

  // ── 水印文字 ──
  onTextInput(e) {
    this.setData({ text: e.detail.value });
  },

  // ── 水印颜色 ──
  onColor(e) {
    this.setData({ wmColor: e.currentTarget.dataset.c });
  },

  // ── 透明度 ──
  onOpacityChange(e) {
    this.setData({ opacity: e.detail.value });
  },

  // ── 字体大小 ──
  onFontChange(e) {
    this.setData({ fontSize: e.detail.value });
  },

  // ── 旋转角度 ──
  onRotationChange(e) {
    this.setData({ rotation: e.detail.value });
  },

  // ── 水印位置 ──
  onPos(e) {
    this.setData({ pos: e.currentTarget.dataset.p });
  },

  // ── 平铺开关 ──
  onTiling() {
    this.setData({ tiling: !this.data.tiling });
  },

  // ── 平铺间距 ──
  onTileGapChange(e) {
    this.setData({ tileGap: e.detail.value });
  },

  // ── 获取水印绘制坐标 ──
  _getWatermarkPos(textW, textH, canvasW, canvasH, pos, padding) {
    let x, y;
    const pw = canvasW * padding;
    const ph = canvasH * padding;

    // 水平
    if (pos.startsWith('t') || pos.startsWith('m') || pos.startsWith('b')) {
      const col = pos[1];
      if (col === 'l') x = pw;
      else if (col === 'c') x = (canvasW - textW) / 2;
      else x = canvasW - textW - pw;
    }
    // 垂直
    if (pos.startsWith('t')) y = ph + textH;
    else if (pos.startsWith('m')) y = (canvasH + textH) / 2;
    else y = canvasH - ph;

    return { x, y };
  },

  // ── Canvas 渲染水印 ──
  async onRender() {
    const { imageUrl, text, wmColor, opacity, fontSize, rotation, pos, tiling, tileGap, canvasW, canvasH } = this.data;
    if (!imageUrl) {
      wx.showToast({ title: '请先选择图片', icon: 'none' });
      return;
    }
    if (!text.trim()) {
      wx.showToast({ title: '请输入水印文字', icon: 'none' });
      return;
    }
    if (this._rendering) return;
    this._rendering = true;
    this.setData({ rendering: true });
    wx.showLoading({ title: '渲染中...' });

    try {
      // 等待 canvas 尺寸更新
      await new Promise(r => setTimeout(r, 100));

      // 获取 canvas 节点
      const query = wx.createSelectorQuery();
      const canvasNode = await new Promise((resolve, reject) => {
        query.select('#wm-canvas')
          .fields({ node: true, size: true })
          .exec((res) => {
            if (res[0] && res[0].node) resolve(res[0].node);
            else reject(new Error('Canvas 节点获取失败'));
          });
      });

      const ctx = canvasNode.getContext('2d');
      const iw = this._imgWidth || canvasW;
      const ih = this._imgHeight || canvasH;

      // 确保 canvas 内部尺寸正确
      canvasNode.width = iw;
      canvasNode.height = ih;

      // 加载原图
      const img = canvasNode.createImage();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      // 绘制原图
      ctx.drawImage(img, 0, 0, iw, ih);

      // 计算实际字体大小（按图片尺寸缩放）
      const scale = Math.max(iw, ih) / 750;
      const actualFontSize = Math.max(12, Math.round(fontSize * scale));
      const alpha = opacity / 100;

      // 解析颜色 + 透明度
      const hex = wmColor;
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);

      ctx.font = `bold ${actualFontSize}px sans-serif`;
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.textBaseline = 'alphabetic';

      const textMetrics = ctx.measureText(text);
      const textW = textMetrics.width;
      const textH = actualFontSize;

      // 旋转角度
      const rad = (rotation * Math.PI) / 180;

      if (tiling) {
        // ── 平铺模式 ──
        const gapScale = Math.max(iw, ih) / 750;
        const gapX = Math.round(tileGap * gapScale) + textW;
        const gapY = Math.round(tileGap * gapScale) + textH;
        const diagonal = Math.sqrt(iw * iw + ih * ih);

        ctx.save();
        ctx.translate(iw / 2, ih / 2);
        ctx.rotate(rad);
        ctx.translate(-iw / 2, -ih / 2);

        const startX = -diagonal / 2;
        const startY = -diagonal / 2;
        const endX = iw + diagonal / 2;
        const endY = ih + diagonal / 2;

        for (let y = startY; y < endY; y += gapY) {
          for (let x = startX; x < endX; x += gapX) {
            ctx.fillText(text, x, y);
          }
        }
        ctx.restore();
      } else {
        // ── 单个水印 ──
        const padding = 0.04;
        const { x, y } = this._getWatermarkPos(textW, textH, iw, ih, pos, padding);

        ctx.save();
        // 移动到文字中心，旋转，再画
        const cx = x + textW / 2;
        const cy = y - textH / 2;
        ctx.translate(cx, cy);
        ctx.rotate(rad);
        ctx.translate(-cx, -cy);
        ctx.fillText(text, x, y);
        ctx.restore();
      }

      // 导出
      await new Promise(r => setTimeout(r, 50));
      const tempPath = await new Promise((resolve, reject) => {
        wx.canvasToTempFilePath({
          canvas: canvasNode,
          x: 0, y: 0,
          width: iw, height: ih,
          destWidth: iw, destHeight: ih,
          fileType: 'png',
          success: (res) => resolve(res.tempFilePath),
          fail: reject
        });
      });

      // 获取文件大小
      const sizeKB = Math.round((await new Promise((resolve) => {
        wx.getFileSystemManager().getFileInfo({
          filePath: tempPath,
          success: (fi) => resolve(fi.size),
          fail: () => resolve(0)
        });
      })) / 1024);
      const sizeStr = sizeKB > 1024 ? (sizeKB / 1024).toFixed(1) + ' MB' : sizeKB + ' KB';

      wx.hideLoading();
      wx.showToast({ title: '渲染完成', icon: 'success' });
      this.setData({ resultUrl: tempPath, resultSize: sizeStr });

    } catch (e) {
      wx.hideLoading();
      console.error('水印渲染失败:', e);
      wx.showToast({ title: '渲染失败: ' + e.message, icon: 'none' });
    } finally {
      this._rendering = false;
      this.setData({ rendering: false });
    }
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

  // ── 分享 ──
  onShareAppMessage() {
    return {
      title: '图片加水印 — 万能工具箱',
      imageUrl: this.data.resultUrl || this.data.imageUrl || ''
    };
  }
});
