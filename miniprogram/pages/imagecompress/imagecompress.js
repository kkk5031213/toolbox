// pages/imagecompress/imagecompress.js
// 图片压缩 — 原生 wx.compressImage + Canvas 缩放，可选策略

// ── 压缩策略 ──
const STRATEGY_OPTIONS = [
  { label: '自动选优', value: 'auto',    icon: '🤖', desc: '两种方案都试，取最小' },
  { label: '仅降质量', value: 'quality', icon: '🎨', desc: '不改分辨率，仅降低编码质量' },
  { label: '仅降分辨率', value: 'resize', icon: '📐', desc: '缩小尺寸 + JPG 重编码' }
];

// ── 质量预设（scale 为 Canvas 兜底缩放比）──
const QUALITY_PRESETS = [
  { label: '低',    value: 30,  scale: 0.35, desc: '文件最小，适合网络传输' },
  { label: '中',    value: 50,  scale: 0.5,  desc: '平衡质量与体积' },
  { label: '标准',  value: 70,  scale: 0.65, desc: '日常分享推荐' },
  { label: '高',    value: 85,  scale: 0.8,  desc: '保留较多细节' },
  { label: '极高',  value: 95,  scale: 0.95, desc: '接近原图质量' }
];

// 功能介绍
const FEATURES = [
  { icon: '🗜️', title: '真实压缩',   desc: '原生引擎 + Canvas 双方案，效果真实可靠' },
  { icon: '🎯', title: '策略可选',   desc: '自动选优 / 仅降质量 / 仅降分辨率，灵活控制' },
  { icon: '📊', title: '效果对比',   desc: '压缩前后大小、压缩率、使用方案一目了然' },
  { icon: '💾', title: '一键保存',   desc: '压缩完成直接保存到手机相册' }
];

// ── 根据质量值计算等级 ──
function getQualityLevel(q) {
  if (q <= 40) return { cls: 'low',  tag: '强压缩' };
  if (q <= 70) return { cls: 'mid',  tag: '标准压缩' };
  return { cls: 'high', tag: '轻度压缩' };
}

// ── 格式化文件大小 ──
function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// ── 获取文件大小（Promise）──
const fs = wx.getFileSystemManager();
function getFileSize(path) {
  return new Promise((resolve, reject) => {
    fs.getFileInfo({ filePath: path, success: r => resolve(r.size), fail: reject });
  });
}

Page({
  data: {
    imageUrl: '',
    imageInfo: null,
    quality: 80,
    qualityPresets: QUALITY_PRESETS,
    strategyOptions: STRATEGY_OPTIONS,
    strategy: 'auto',
    features: FEATURES,
    compressing: false,
    result: null,
    qualityLevel: getQualityLevel(80),
    showPreview: false   // 是否显示对比预览
  },

  // ── 选择图片 ──
  onChooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const file = res.tempFiles[0];
        const tempPath = file.tempFilePath;
        wx.getImageInfo({
          src: tempPath,
          success: (info) => {
            const totalPx = info.width * info.height;
            const megapixels = totalPx >= 1000000
              ? (totalPx / 1000000).toFixed(1) + 'M'
              : Math.round(totalPx / 1000) + 'K';
            this.setData({
              imageUrl: tempPath,
              imageInfo: {
                width: info.width,
                height: info.height,
                size: formatSize(file.size),
                megapixels,
                _bytes: file.size,
                _path: tempPath
              },
              result: null,
              showPreview: false
            });
            this._doCompress();
          }
        });
      }
    });
  },

  // ── 质量预设点击 ──
  onPreset(e) {
    const val = parseInt(e.currentTarget.dataset.value);
    this.setData({ quality: val, qualityLevel: getQualityLevel(val) });
    if (this.data.imageUrl) this._doCompress();
  },

  // ── 滑块变化 ──
  onQualityChange(e) {
    const val = e.detail.value;
    this.setData({ quality: val, qualityLevel: getQualityLevel(val) });
  },

  onQualityFinish() {
    if (this.data.imageUrl) this._doCompress();
  },

  // ── 策略切换 ──
  onStrategy(e) {
    const val = e.currentTarget.dataset.value;
    this.setData({ strategy: val });
    if (this.data.imageUrl) this._doCompress();
  },

  // ── 根据 quality 值计算 Canvas 缩放比 ──
  _getScale(quality) {
    let closest = QUALITY_PRESETS[0];
    let minDist = Math.abs(quality - closest.value);
    for (let i = 1; i < QUALITY_PRESETS.length; i++) {
      const dist = Math.abs(quality - QUALITY_PRESETS[i].value);
      if (dist < minDist) { minDist = dist; closest = QUALITY_PRESETS[i]; }
    }
    if (minDist <= 5) return closest.scale;
    // 线性插值：quality 10→100 对应 scale 0.3→0.95
    const t = (quality - 10) / 90;
    return 0.3 + t * 0.65;
  },

  // ── 原生压缩（仅降质量）──
  async _nativeCompress(path, quality) {
    const res = await new Promise((resolve, reject) => {
      wx.compressImage({
        src: path,
        quality: quality,
        success: resolve,
        fail: reject
      });
    });
    const bytes = await getFileSize(res.tempFilePath);
    return { url: res.tempFilePath, bytes, method: 'quality' };
  },

  // ── Canvas 压缩（降分辨率）──
  async _canvasCompress(path, width, height, scale) {
    const outW = Math.max(1, Math.round(width * scale));
    const outH = Math.max(1, Math.round(height * scale));

    const canvas = wx.createOffscreenCanvas({
      type: '2d', width: outW, height: outH
    });
    const ctx = canvas.getContext('2d');
    const img = canvas.createImage();
    await new Promise((ok, fail) => {
      img.onload = ok; img.onerror = fail; img.src = path;
    });
    ctx.drawImage(img, 0, 0, outW, outH);

    const canvasUrl = await new Promise((ok, fail) => {
      wx.canvasToTempFilePath({
        canvas, fileType: 'jpg',
        success: r => ok(r.tempFilePath), fail
      });
    });
    const bytes = await getFileSize(canvasUrl);
    return { url: canvasUrl, bytes, method: 'resize', outW, outH };
  },

  // ── 执行压缩（按策略）──
  async _doCompress() {
    const { imageInfo, quality, strategy } = this.data;
    if (!imageInfo) return;

    this.setData({ compressing: true });
    wx.showLoading({ title: '压缩中...' });

    const originalBytes = imageInfo._bytes;
    const path = imageInfo._path;

    let result = null;
    const candidates = [];

    try {
      // ═══ 按策略决定执行哪些方案 ═══
      const doNative = strategy === 'auto' || strategy === 'quality';
      const doCanvas = strategy === 'auto' || strategy === 'resize';

      // 方案一：原生压缩
      if (doNative) {
        try {
          const r = await this._nativeCompress(path, quality);
          candidates.push(r);
        } catch (e) {
          console.warn('[native compress failed]', e);
        }
      }

      // 方案二：Canvas 缩放
      if (doCanvas) {
        try {
          const scale = this._getScale(quality);
          const r = await this._canvasCompress(path, imageInfo.width, imageInfo.height, scale);
          candidates.push(r);
        } catch (e) {
          console.warn('[canvas compress failed]', e);
        }
      }

      // ═══ 从候选中选最优 ═══
      // 过滤掉比原图大的
      const valid = candidates.filter(c => c.bytes < originalBytes);
      if (valid.length > 0) {
        // 取最小的
        valid.sort((a, b) => a.bytes - b.bytes);
        result = valid[0];
      }

      // ═══ 安全网：所有方案都比原图大 → 用原图 ═══
      if (!result) {
        result = { url: path, bytes: originalBytes, method: 'none' };
      }

      // ═══ 计算结果展示 ═══
      const compressedBytes = result.bytes;
      const ratio = originalBytes > 0
        ? Math.round((1 - compressedBytes / originalBytes) * 100)
        : 0;
      const isSame = compressedBytes >= originalBytes;

      // 方案标签
      const methodLabels = {
        quality: '原生降质量',
        resize: 'Canvas 降分辨率',
        none: '压缩无效'
      };
      const methodLabel = methodLabels[result.method] || '未知';

      // 压缩无效时的建议
      let suggest = '';
      if (result.method === 'none') {
        if (strategy === 'quality') {
          suggest = '试试「自动选优」或「降分辨率」策略';
        } else if (strategy === 'resize') {
          suggest = '试试「自动选优」或降低质量';
        } else {
          suggest = '图片可能已经过高度压缩';
        }
      }

      // 输出分辨率
      let outW = imageInfo.width;
      let outH = imageInfo.height;
      if (result.method === 'resize' && result.outW) {
        outW = result.outW;
        outH = result.outH;
      }

      this.setData({
        result: {
          originalSize: imageInfo.size,
          compressedSize: formatSize(compressedBytes),
          compressedUrl: result.url,
          ratio: isSame ? '0%' : ratio + '%',
          isSame,
          method: result.method,
          methodLabel,
          suggest,
          outW,
          outH,
          scale: result.method === 'resize'
            ? Math.round(result.outW / imageInfo.width * 100) + '%'
            : '100%',
          _saved: false
        }
      });
    } catch (err) {
      console.error('[compress]', err);
      wx.showToast({ title: '压缩失败', icon: 'none' });
    } finally {
      this.setData({ compressing: false });
      wx.hideLoading();
    }
  },

  // ── 切换预览对比 ──
  onTogglePreview() {
    this.setData({ showPreview: !this.data.showPreview });
  },

  // ── 保存到相册 ──
  onSave() {
    const url = this.data.result && this.data.result.compressedUrl;
    if (!url) return;

    wx.saveImageToPhotosAlbum({
      filePath: url,
      success: () => {
        wx.showToast({ title: '已保存到相册', icon: 'success' });
        this.setData({ 'result._saved': true });
      },
      fail: (err) => {
        if (err.errMsg.includes('auth deny') || err.errMsg.includes('authorize')) {
          wx.showModal({
            title: '需要权限',
            content: '请在设置中允许保存图片到相册',
            confirmText: '去设置',
            success: (res) => { if (res.confirm) wx.openSetting(); }
          });
        } else {
          wx.showToast({ title: '保存失败', icon: 'none' });
        }
      }
    });
  },

  // ── 重新选择 ──
  onReset() {
    this.setData({
      imageUrl: '',
      imageInfo: null,
      result: null,
      quality: 80,
      qualityLevel: getQualityLevel(80),
      showPreview: false
    });
  },

  // ── 分享 ──
  onShareAppMessage() {
    const r = this.data.result;
    return {
      title: r && !r.isSame
        ? `图片压缩 ${r.ratio}（${r.methodLabel}）— ${r.originalSize} → ${r.compressedSize}`
        : '图片压缩工具 — 轻松减小图片体积',
      path: '/pages/imagecompress/imagecompress'
    };
  },

  onShareTimeline() {
    return { title: '图片压缩工具 — 轻松减小图片体积' };
  }
});
