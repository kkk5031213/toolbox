// pages/imagecrop/imagecrop.js
// 图片裁剪 — Canvas 2D 真实裁剪 + 可拖动裁剪框

// ── 裁剪比例配置（iconW/iconH 为按钮图标尺寸 rpx）──
const RATIO_OPTIONS = [
  { label: '自由', value: 'free', w: 0, h: 0, iconW: 0, iconH: 0 },
  { label: '1:1', value: '1:1', w: 1, h: 1, iconW: 36, iconH: 36 },
  { label: '4:3', value: '4:3', w: 4, h: 3, iconW: 36, iconH: 27 },
  { label: '3:4', value: '3:4', w: 3, h: 4, iconW: 27, iconH: 36 },
  { label: '16:9', value: '16:9', w: 16, h: 9, iconW: 36, iconH: 20 },
  { label: '9:16', value: '9:16', w: 9, h: 16, iconW: 20, iconH: 36 }
];

// 功能介绍
const FEATURES = [
  { icon: '✂️', title: '多比例裁剪', desc: '支持自由、1:1、4:3、16:9 等常用比例' },
  { icon: '🖐️', title: '拖动调整', desc: '拖动裁剪框位置，拖动角落调整大小' },
  { icon: '🔄', title: '旋转图片', desc: '支持 90° 旋转，裁剪结果同步旋转' },
  { icon: '💾', title: '一键保存', desc: '裁剪完成自动保存到手机相册' }
];

// 裁剪框最小尺寸（百分比）
const MIN_SIZE = 0.1;

// ── 格式化文件大小 ──
function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// 限制值在 [min, max] 范围内
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

Page({
  data: {
    imageUrl: '',
    imageInfo: null,
    ratioOptions: RATIO_OPTIONS,
    features: FEATURES,
    ratio: '1:1',
    rotation: 0,
    cropRect: null,        // { x, y, w, h } 百分比（0~1）
    cropping: false,
    resultUrl: ''
  },

  // 触摸状态（不放在 data 中，避免频繁 setData）
  _touch: null,
  _previewSize: null,       // { width, height }

  // ── 选择图片 ──
  onChooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['original', 'compressed'],
      success: (res) => {
        const file = res.tempFiles[0];
        const tempPath = file.tempFilePath;
        wx.getImageInfo({
          src: tempPath,
          success: (info) => {
            this.setData({
              imageUrl: tempPath,
              imageInfo: {
                width: info.width,
                height: info.height,
                size: formatSize(file.size),
                type: info.type || '未知'
              },
              rotation: 0,
              resultUrl: ''
            });
            // 先获取容器尺寸，再计算裁剪框（异步顺序）
            setTimeout(() => this._measurePreview().then(() => this._updateCropRect()), 350);
          }
        });
      }
    });
  },

  // ── 获取预览区尺寸（Promise 版，每次裁剪前重新测量）──
  _measurePreview() {
    return new Promise((resolve) => {
      this.createSelectorQuery().select('.ic-preview').boundingClientRect((rect) => {
        if (rect) {
          this._previewSize = { width: rect.width, height: rect.height };
        }
        resolve();
      }).exec();
    });
  },

  // ── 切换比例 ──
  onRatio(e) {
    this.setData({ ratio: e.currentTarget.dataset.r });
    this._updateCropRect();
  },

  // ── 旋转 ──
  onRotate() {
    this.setData({ rotation: (this.data.rotation + 90) % 360 });
    this._updateCropRect();
  },

  // ── 重置旋转 ──
  onResetRotation() {
    this.setData({ rotation: 0 });
    this._updateCropRect();
  },

  // ── 重新选择 ──
  onReselect() {
    this.setData({ imageUrl: '', imageInfo: null, rotation: 0, resultUrl: '' });
    this.onChooseImage();
  },

  // ── 取消 ──
  onCancel() {
    this.setData({ imageUrl: '', imageInfo: null, rotation: 0, cropRect: null, resultUrl: '' });
  },

  // ── 计算裁剪区域（保证视觉比例准确）──
  _updateCropRect() {
    const info = this.data.imageInfo;
    if (!info) return;

    const opt = RATIO_OPTIONS.find(r => r.value === this.data.ratio);
    if (!opt || opt.value === 'free') {
      this.setData({ cropRect: { x: 0.05, y: 0.05, w: 0.9, h: 0.9 } });
      return;
    }

    // 需要容器尺寸来计算百分比，保证视觉比例正确
    const ps = this._previewSize || { width: 375, height: 260 };
    const targetRatio = opt.w / opt.h; // 目标宽高比
    const containerRatio = ps.width / ps.height; // 容器宽高比

    // cropW / cropH 是容器宽/高的百分比
    // 实际像素比 = (cropW * ps.width) / (cropH * ps.height) 要等于 targetRatio
    // 即 cropH = cropW * containerRatio / targetRatio
    let cropW, cropH;
    if (containerRatio >= targetRatio) {
      // 容器比目标更宽 → 宽度受限
      cropH = 0.85;
      cropW = cropH * targetRatio / containerRatio;
    } else {
      // 容器比目标更高 → 高度受限
      cropW = 0.85;
      cropH = cropW * containerRatio / targetRatio;
    }

    // 安全限制
    cropW = Math.min(cropW, 0.95);
    cropH = Math.min(cropH, 0.95);

    this.setData({
      cropRect: {
        x: (1 - cropW) / 2,
        y: (1 - cropH) / 2,
        w: cropW,
        h: cropH
      }
    });
  },

  // ══════════════════════════════════════
  // 触摸拖动 / 缩放裁剪框
  // ══════════════════════════════════════

  onCropTouchStart(e) {
    if (!this.data.cropRect) return;
    const touch = e.touches[0];
    const corner = e.currentTarget.dataset.corner || '';
    this._touch = {
      startX: touch.clientX,
      startY: touch.clientY,
      corner,
      // 快照当前裁剪框
      rect: { ...this.data.cropRect }
    };
  },

  onCropTouchMove(e) {
    if (!this._touch || !this._previewSize) return;
    const touch = e.touches[0];
    const pw = this._previewSize.width;
    const ph = this._previewSize.height;
    const dx = (touch.clientX - this._touch.startX) / pw;
    const dy = (touch.clientY - this._touch.startY) / ph;
    const orig = this._touch.rect;
    const corner = this._touch.corner;

    let { x, y, w, h } = orig;

    if (!corner) {
      // 拖动整个裁剪框
      x = clamp(orig.x + dx, 0, 1 - orig.w);
      y = clamp(orig.y + dy, 0, 1 - orig.h);
    } else {
      // 角落缩放（保持比例）
      const opt = RATIO_OPTIONS.find(r => r.value === this.data.ratio);
      const locked = opt && opt.value !== 'free';
      const ratio = locked ? (opt.w / opt.h) : (orig.w / orig.h);

      if (corner === 'br') {
        w = clamp(orig.w + dx, MIN_SIZE, 1 - orig.x);
        h = locked ? w / ratio * (pw / ph) : clamp(orig.h + dy, MIN_SIZE, 1 - orig.y);
        if (locked) h = w / ratio * (pw / ph);
      } else if (corner === 'bl') {
        w = clamp(orig.w - dx, MIN_SIZE, orig.x + orig.w);
        x = orig.x + orig.w - w;
        h = locked ? w / ratio * (pw / ph) : clamp(orig.h + dy, MIN_SIZE, 1 - orig.y);
        if (locked) h = w / ratio * (pw / ph);
      } else if (corner === 'tr') {
        w = clamp(orig.w + dx, MIN_SIZE, 1 - orig.x);
        h = locked ? w / ratio * (pw / ph) : clamp(orig.h - dy, MIN_SIZE, orig.y + orig.h);
        y = orig.y + orig.h - h;
        if (locked) h = w / ratio * (pw / ph);
      } else if (corner === 'tl') {
        w = clamp(orig.w - dx, MIN_SIZE, orig.x + orig.w);
        x = orig.x + orig.w - w;
        h = locked ? w / ratio * (pw / ph) : clamp(orig.h - dy, MIN_SIZE, orig.y + orig.h);
        y = orig.y + orig.h - h;
        if (locked) h = w / ratio * (pw / ph);
      }

      // 确保不超出边界
      x = clamp(x, 0, 1 - MIN_SIZE);
      y = clamp(y, 0, 1 - MIN_SIZE);
      w = clamp(w, MIN_SIZE, 1 - x);
      h = clamp(h, MIN_SIZE, 1 - y);
    }

    this.setData({ cropRect: { x, y, w, h } });
  },

  onCropTouchEnd() {
    this._touch = null;
  },

  // ══════════════════════════════════════
  // 执行裁剪并保存
  // ══════════════════════════════════════

  async onCrop() {
    const { imageUrl, imageInfo, cropRect, rotation } = this.data;
    if (!imageUrl || !imageInfo || !cropRect) return;

    this.setData({ cropping: true });
    wx.showLoading({ title: '裁剪中...' });

    try {
      // ① 重新测量容器尺寸（防止布局变化后尺寸不准）
      await this._measurePreview();
      const ps = this._previewSize || { width: 375, height: 520 };

      // ② 原图尺寸（getImageInfo 返回的已含 EXIF 旋转后的宽高）
      const srcW = imageInfo.width;
      const srcH = imageInfo.height;

      // ③ CSS 旋转后，图片在容器中的显示尺寸（90/270° 宽高互换）
      const isRotated = rotation === 90 || rotation === 270;
      const dispW = isRotated ? srcH : srcW;
      const dispH = isRotated ? srcW : srcH;

      // ④ 计算 aspectFit 后图片在容器中的实际渲染区域（基于显示尺寸）
      const dispRatio = dispW / dispH;
      const boxRatio = ps.width / ps.height;
      let renderW, renderH, offsetX, offsetY;
      if (dispRatio > boxRatio) {
        renderW = ps.width;
        renderH = ps.width / dispRatio;
        offsetX = 0;
        offsetY = (ps.height - renderH) / 2;
      } else {
        renderH = ps.height;
        renderW = ps.height * dispRatio;
        offsetX = (ps.width - renderW) / 2;
        offsetY = 0;
      }

      // ⑤ 裁剪框（容器百分比）→ 容器像素
      const cropBoxX = cropRect.x * ps.width;
      const cropBoxY = cropRect.y * ps.height;
      const cropBoxR = (cropRect.x + cropRect.w) * ps.width;  // 右边界
      const cropBoxB = (cropRect.y + cropRect.h) * ps.height; // 下边界

      // 相对于图片渲染区域（含 letterbox 偏移），裁剪掉超出部分
      const relX = Math.max(0, cropBoxX - offsetX);
      const relY = Math.max(0, cropBoxY - offsetY);
      const relR = Math.min(cropBoxR, offsetX + renderW) - offsetX;
      const relB = Math.min(cropBoxB, offsetY + renderH) - offsetY;

      // ⑥ 渲染像素 → 显示像素坐标（0 ~ dispW/dispH）
      const dxStart = (relX / renderW) * dispW;
      const dyStart = (relY / renderH) * dispH;
      const dxEnd   = (relR / renderW) * dispW;
      const dyEnd   = (relB / renderH) * dispH;

      // ⑦ 显示像素 → 原图像素（根据 CSS 旋转角度反向映射）
      let sx, sy, sw, sh;
      if (rotation === 0) {
        sx = Math.round(dxStart);
        sy = Math.round(dyStart);
        sw = Math.max(1, Math.round(dxEnd - dxStart));
        sh = Math.max(1, Math.round(dyEnd - dyStart));
      } else if (rotation === 90) {
        // 90° 顺时针旋转：显示(dx,dy) → 原图(dy, srcW-dx)
        sx = Math.round(dyStart);
        sy = Math.round(srcW - dxEnd);
        sw = Math.max(1, Math.round(dyEnd - dyStart));
        sh = Math.max(1, Math.round(dxEnd - dxStart));
      } else if (rotation === 180) {
        sx = Math.round(srcW - dxEnd);
        sy = Math.round(srcH - dyEnd);
        sw = Math.max(1, Math.round(dxEnd - dxStart));
        sh = Math.max(1, Math.round(dyEnd - dyStart));
      } else { // 270
        // 270° 顺时针：显示(dx,dy) → 原图(srcH-dy, dx)
        sx = Math.round(srcH - dyEnd);
        sy = Math.round(dxStart);
        sw = Math.max(1, Math.round(dyEnd - dyStart));
        sh = Math.max(1, Math.round(dxEnd - dxStart));
      }

      // 确保不超出原图边界
      const finalX = clamp(sx, 0, srcW - 1);
      const finalY = clamp(sy, 0, srcH - 1);
      const finalW = clamp(sw, 1, srcW - finalX);
      const finalH = clamp(sh, 1, srcH - finalY);

      // ⑧ 输出尺寸（DPR 缩放保证清晰度）
      const dpr = wx.getWindowInfo().pixelRatio || 2;
      const outW = Math.round(finalW * dpr);
      const outH = Math.round(finalH * dpr);

      // ⑨ Canvas 绘制
      const query = this.createSelectorQuery();
      query.select('#cropCanvas')
        .fields({ node: true, size: true })
        .exec(async (res) => {
          if (!res[0] || !res[0].node) {
            wx.hideLoading();
            this.setData({ cropping: false });
            wx.showToast({ title: '初始化失败', icon: 'none' });
            return;
          }

          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');
          canvas.width = outW;
          canvas.height = outH;

          const img = canvas.createImage();
          img.src = imageUrl;
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });

          ctx.clearRect(0, 0, outW, outH);
          // 直接从原图裁切目标区域，绘制到 canvas
          ctx.drawImage(img, finalX, finalY, finalW, finalH, 0, 0, outW, outH);

          // ⑩ 导出图片
          const tempPath = await new Promise((resolve, reject) => {
            wx.canvasToTempFilePath({
              canvas, x: 0, y: 0,
              width: outW, height: outH,
              destWidth: outW, destHeight: outH,
              fileType: 'jpg', quality: 0.95,
              success: (r) => resolve(r.tempFilePath),
              fail: reject
            });
          });

          wx.hideLoading();
          this.setData({ resultUrl: tempPath, cropping: false });

          try {
            await wx.saveImageToPhotosAlbum({ filePath: tempPath });
            wx.showToast({ title: '已保存到相册', icon: 'success' });
          } catch (err) {
            if (err.errMsg && err.errMsg.includes('auth deny')) {
              wx.showModal({
                title: '提示',
                content: '需要相册权限才能保存图片',
                confirmText: '去设置',
                success: (r) => { if (r.confirm) wx.openSetting(); }
              });
            } else {
              wx.showToast({ title: '保存失败', icon: 'none' });
            }
          }
        });
    } catch (err) {
      wx.hideLoading();
      this.setData({ cropping: false });
      wx.showToast({ title: '裁剪失败', icon: 'none' });
    }
  },

  onPreviewResult() {
    if (!this.data.resultUrl) return;
    wx.previewImage({ urls: [this.data.resultUrl] });
  },

  onShareAppMessage() {
    return { title: '图片裁剪 — 拖动裁剪框，自由调整比例', path: '/pages/imagecrop/imagecrop' };
  }
});
