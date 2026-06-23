// pages/imageconvert/imageconvert.js
// 图片格式转换 — Canvas 2D 真实转换

// 功能介绍
const FEATURES = [
  { icon: '🔄', title: '格式互转', desc: '支持 JPEG、PNG 两种格式互相转换' },
  { icon: '📊', title: '质量可调', desc: 'JPEG 输出质量 10%-100% 精确控制' },
  { icon: '📐', title: '尺寸对比', desc: '实时显示转换前后文件大小变化' },
  { icon: '💾', title: '一键保存', desc: '高清输出转换结果，保存到手机相册' }
];

// 目标格式选项
const FORMAT_OPTIONS = [
  { label: 'JPEG', value: 'jpg', desc: '体积小，适合照片' },
  { label: 'PNG', value: 'png', desc: '无损，支持透明' }
];

Page({
  data: {
    imageUrl: '',
    features: FEATURES,
    formatOptions: FORMAT_OPTIONS,
    format: 'jpg',
    formatLabel: 'JPG',
    quality: 90,
    // 画布尺寸
    canvasW: 1,
    canvasH: 1,
    // 状态
    converting: false,
    resultUrl: '',
    // 文件信息
    originalSize: '',    // 原始大小
    originalFormat: '',  // 原始格式
    originalWidth: 0,
    originalHeight: 0,
    convertedSize: ''    // 转换后大小
  },

  // ── 生命周期：退出时清理 loading，防止卡死 ──
  onUnload() {
    if (this._converting) {
      this._converting = false;
      try { wx.hideLoading(); } catch (e) {}
    }
  },

  // ── 选择图片 ──
  onChoose() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: (res) => {
        const path = res.tempFiles[0].tempFilePath;
        this.setData({ imageUrl: path, resultUrl: '', convertedSize: '' });
        this._loadImageInfo(path);
      }
    });
  },

  // ── 更换图片 ──
  onChangeImage() {
    this.onChoose();
  },

  // ── 获取图片信息 ──
  _loadImageInfo(path) {
    wx.getImageInfo({
      src: path,
      success: (info) => {
        // 检测格式
        const ext = (info.type || path.split('.').pop() || 'jpg').toLowerCase();
        const formatMap = { jpeg: 'JPEG', jpg: 'JPEG', png: 'PNG', webp: 'WebP', gif: 'GIF', bmp: 'BMP' };
        const fmtLabel = formatMap[ext] || ext.toUpperCase();

        this._imgWidth = info.width;
        this._imgHeight = info.height;

        this.setData({
          canvasW: info.width,
          canvasH: info.height,
          originalWidth: info.width,
          originalHeight: info.height,
          originalFormat: fmtLabel
        });

        // 获取文件大小
        wx.getFileSystemManager().getFileInfo({
          filePath: path,
          success: (fi) => {
            this._originalBytes = fi.size;
            this.setData({ originalSize: this._formatSize(fi.size) });
          }
        });
      }
    });
  },

  // ── 格式化文件大小 ──
  _formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  },

  // ── 选择格式 ──
  onFormat(e) {
    const f = e.currentTarget.dataset.f;
    this.setData({ format: f, formatLabel: f.toUpperCase(), resultUrl: '', convertedSize: '' });
  },

  // ── 调节质量 ──
  onQualityChange(e) {
    this.setData({ quality: e.detail.value });
  },

  // ── Canvas 格式转换 ──
  async onConvert() {
    const { imageUrl, format, quality, canvasW, canvasH } = this.data;
    if (!imageUrl) {
      wx.showToast({ title: '请先选择图片', icon: 'none' });
      return;
    }
    if (this._converting) return;
    this._converting = true;
    this.setData({ converting: true });
    wx.showLoading({ title: '转换中...' });

    try {
      // 等待 canvas 尺寸
      await new Promise(r => setTimeout(r, 100));

      // 获取 canvas 节点
      const query = wx.createSelectorQuery();
      const canvasNode = await new Promise((resolve, reject) => {
        query.select('#icv-canvas')
          .fields({ node: true, size: true })
          .exec((res) => {
            if (res[0] && res[0].node) resolve(res[0].node);
            else reject(new Error('Canvas 节点获取失败'));
          });
      });

      const ctx = canvasNode.getContext('2d');
      const iw = this._imgWidth || canvasW;
      const ih = this._imgHeight || canvasH;

      // 设置 canvas 内部尺寸
      canvasNode.width = iw;
      canvasNode.height = ih;

      // JPEG 不支持透明，填白底
      if (format === 'jpg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, iw, ih);
      }

      // 加载原图
      const img = canvasNode.createImage();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      // 绘制
      ctx.drawImage(img, 0, 0, iw, ih);

      // 导出
      await new Promise(r => setTimeout(r, 50));
      const qualityVal = quality / 100;
      const tempPath = await new Promise((resolve, reject) => {
        wx.canvasToTempFilePath({
          canvas: canvasNode,
          x: 0, y: 0,
          width: iw, height: ih,
          destWidth: iw, destHeight: ih,
          fileType: format,
          quality: format === 'png' ? 1 : qualityVal,
          success: (res) => resolve(res.tempFilePath),
          fail: reject
        });
      });

      // 获取转换后大小
      const newSize = await new Promise((resolve) => {
        wx.getFileSystemManager().getFileInfo({
          filePath: tempPath,
          success: (fi) => resolve(fi.size),
          fail: () => resolve(0)
        });
      });

      wx.hideLoading();
      wx.showToast({ title: '转换完成', icon: 'success' });
      this.setData({
        resultUrl: tempPath,
        convertedSize: this._formatSize(newSize)
      });

    } catch (e) {
      wx.hideLoading();
      console.error('格式转换失败:', e);
      wx.showToast({ title: '转换失败: ' + e.message, icon: 'none' });
    } finally {
      this._converting = false;
      this.setData({ converting: false });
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
      title: '图片格式转换 — 万能工具箱',
      imageUrl: this.data.resultUrl || this.data.imageUrl || ''
    };
  }
});
