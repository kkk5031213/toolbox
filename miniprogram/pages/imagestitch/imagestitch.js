// pages/imagestitch/imagestitch.js
// 图片拼接 — Canvas 2D 真实拼接

// ── 方向选项 ──
const DIR_OPTIONS = [
  { label: '横向', value: 'h', icon: '↔️' },
  { label: '纵向', value: 'v', icon: '↕️' },
  { label: '网格', value: 'g', icon: '▦' }
];

// 背景色选项
const BG_COLORS = [
  { label: '白色', value: '#FFFFFF' },
  { label: '黑色', value: '#000000' },
  { label: '灰色', value: '#F0F0F0' },
  { label: '透明', value: '' }
];

// 功能介绍
const FEATURES = [
  { icon: '🧩', title: '多图拼接', desc: '支持最多 9 张图片横向、纵向或网格拼接' },
  { icon: '🎨', title: '背景可调', desc: '间距大小和背景颜色自由设置' },
  { icon: '👁️', title: '实时预览', desc: '设置变更即时预览拼接效果' },
  { icon: '💾', title: '一键保存', desc: 'Canvas 2D 拼接输出，保存到手机相册' }
];

Page({
  data: {
    images: [],           // 图片路径数组
    imageInfos: [],       // 图片尺寸信息
    dirOptions: DIR_OPTIONS,
    bgColors: BG_COLORS,
    features: FEATURES,
    dir: 'v',
    gap: 4,               // 间距 px
    bgColor: '#FFFFFF',
    gridCols: 2,          // 网格列数
    canvasW: 1,           // 画布宽度（页面 canvas 绑定）
    canvasH: 1,           // 画布高度
    stitching: false,
    resultUrl: '',
    resultSize: ''
  },

  // ── 添加图片 ──
  onAdd() {
    const remain = 9 - this.data.images.length;
    if (remain <= 0) {
      wx.showToast({ title: '最多选择 9 张', icon: 'none' });
      return;
    }
    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      success: (res) => {
        const newPaths = res.tempFiles.map(f => f.tempFilePath);
        const allPaths = this.data.images.concat(newPaths);
        this.setData({ images: allPaths, resultUrl: '' });
        this._loadImageInfos(allPaths);
      }
    });
  },

  // ── 获取图片尺寸信息 ──
  _loadImageInfos(paths) {
    const infos = [];
    let loaded = 0;
    paths.forEach((path, idx) => {
      wx.getImageInfo({
        src: path,
        success: (info) => {
          infos[idx] = { width: info.width, height: info.height };
        },
        fail: () => {
          infos[idx] = { width: 0, height: 0 };
        },
        complete: () => {
          loaded++;
          if (loaded === paths.length) {
            this.setData({ imageInfos: infos });
          }
        }
      });
    });
  },

  // ── 删除图片 ──
  onRemove(e) {
    const idx = e.currentTarget.dataset.idx;
    const images = this.data.images.filter((_, i) => i !== idx);
    const imageInfos = this.data.imageInfos.filter((_, i) => i !== idx);
    this.setData({ images, imageInfos, resultUrl: '' });
  },

  // ── 切换方向 ──
  onDir(e) {
    this.setData({ dir: e.currentTarget.dataset.d, resultUrl: '' });
  },

  // ── 间距调整 ──
  onGapChanging(e) {
    this.setData({ gap: parseInt(e.detail.value) || 0 });
  },

  onGapChange(e) {
    this.setData({ gap: parseInt(e.detail.value) || 0, resultUrl: '' });
  },

  // ── 背景色选择 ──
  onBgColor(e) {
    this.setData({ bgColor: e.currentTarget.dataset.c, resultUrl: '' });
  },

  // ── 网格列数 ──
  onGridCols(e) {
    this.setData({ gridCols: parseInt(e.currentTarget.dataset.c), resultUrl: '' });
  },

  // ── 获取页面 canvas 节点 ──
  _getCanvasNode() {
    return new Promise((resolve, reject) => {
      const query = wx.createSelectorQuery();
      query.select('#stitch-canvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (res && res[0] && res[0].node) {
            resolve(res[0].node);
          } else {
            reject(new Error('canvas节点获取失败'));
          }
        });
    });
  },

  // ── 加载单张图片（带超时）──
  _loadImage(canvas, path, timeout = 15000) {
    return new Promise((resolve, reject) => {
      const img = canvas.createImage();
      let done = false;
      const timer = setTimeout(() => {
        if (!done) { done = true; reject(new Error('图片加载超时')); }
      }, timeout);
      img.onload = () => { if (!done) { done = true; clearTimeout(timer); resolve(img); } };
      img.onerror = (e) => { if (!done) { done = true; clearTimeout(timer); reject(e); } };
      img.src = path;
    });
  },

  // ── Canvas 拼接（使用页面级 canvas）──
  async onStitch() {
    if (this._stitching) return;
    const { images, imageInfos, dir, gap, bgColor, gridCols } = this.data;
    if (images.length < 2) {
      wx.showToast({ title: '至少选 2 张图片', icon: 'none' });
      return;
    }

    this._stitching = true;
    this.setData({ stitching: true, resultUrl: '', resultSize: '' });
    wx.showLoading({ title: '准备中...' });

    try {
      const infos = imageInfos.length === images.length
        ? imageInfos
        : images.map(() => ({ width: 800, height: 600 }));
      const gapPx = gap * 2;

      // ① 计算画布尺寸
      let canvasW, canvasH;
      if (dir === 'h') {
        canvasH = Math.max(...infos.map(i => i.height));
        canvasW = infos.reduce((s, i) => s + i.width, 0) + gapPx * (images.length - 1);
      } else if (dir === 'v') {
        canvasW = Math.max(...infos.map(i => i.width));
        canvasH = infos.reduce((s, i) => s + i.height, 0) + gapPx * (images.length - 1);
      } else {
        const cols = Math.min(gridCols, images.length);
        const rows = Math.ceil(images.length / cols);
        canvasW = Math.max(...infos.map(i => i.width)) * cols + gapPx * (cols - 1);
        canvasH = Math.max(...infos.map(i => i.height)) * rows + gapPx * (rows - 1);
      }

      // ② 限制最大尺寸（真机安全值）
      const MAX_SIZE = 2560;
      let sf = 1;
      if (canvasW > MAX_SIZE || canvasH > MAX_SIZE) {
        sf = MAX_SIZE / Math.max(canvasW, canvasH);
        canvasW = Math.floor(canvasW * sf);
        canvasH = Math.floor(canvasH * sf);
      }

      // ③ 通过 setData 设置页面 canvas 尺寸，等待原生层重新分配
      await new Promise((resolve) => {
        this.setData({ canvasW, canvasH }, () => {
          // setData 回调后再等一帧确保原生层完成分配
          setTimeout(resolve, 100);
        });
      });

      // ④ 获取 canvas 节点
      wx.showLoading({ title: '初始化画布...' });
      const canvas = await this._getCanvasNode();
      canvas.width = canvasW;
      canvas.height = canvasH;
      const ctx = canvas.getContext('2d');

      if (bgColor) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvasW, canvasH);
      }

      // ⑤ 逐张加载→绘制
      let x = 0, y = 0;
      for (let i = 0; i < images.length; i++) {
        wx.showLoading({ title: `拼接中 ${i + 1}/${images.length}...` });

        const img = await this._loadImage(canvas, images[i]);
        const iw = infos[i].width;
        const ih = infos[i].height;

        if (dir === 'h') {
          const drawH = canvasH;
          const drawW = Math.floor(iw * (canvasH / ih) * sf);
          ctx.drawImage(img, x, 0, drawW, drawH);
          x += drawW + Math.round(gapPx * sf);
        } else if (dir === 'v') {
          const drawW = canvasW;
          const drawH = Math.floor(ih * (canvasW / iw) * sf);
          ctx.drawImage(img, 0, y, drawW, drawH);
          y += drawH + Math.round(gapPx * sf);
        } else {
          const cols = Math.min(gridCols, images.length);
          const rows = Math.ceil(images.length / cols);
          const gapScaled = Math.round(gapPx * sf);
          const cellW = Math.floor((canvasW - gapScaled * (cols - 1)) / cols);
          const cellH = Math.floor((canvasH - gapScaled * (rows - 1)) / rows);
          const col = i % cols;
          const row = Math.floor(i / cols);
          ctx.drawImage(img, col * (cellW + gapScaled), row * (cellH + gapScaled), cellW, cellH);
        }

        // 让出主线程
        await new Promise(r => setTimeout(r, 30));
      }

      // ⑥ 导出
      wx.showLoading({ title: '导出中...' });
      const tempPath = await new Promise((resolve, reject) => {
        wx.canvasToTempFilePath({
          canvas,
          x: 0, y: 0,
          width: canvasW,
          height: canvasH,
          destWidth: canvasW,
          destHeight: canvasH,
          fileType: bgColor ? 'jpg' : 'png',
          quality: 0.95,
          success: r => resolve(r.tempFilePath),
          fail: reject
        });
      });

      // 获取结果文件大小
      const fs = wx.getFileSystemManager();
      const fileStat = await new Promise((resolve, reject) => {
        fs.getFileInfo({ filePath: tempPath, success: resolve, fail: reject });
      });
      const sizeKB = (fileStat.size / 1024).toFixed(1);
      const sizeLabel = fileStat.size > 1024 * 1024
        ? (fileStat.size / (1024 * 1024)).toFixed(2) + ' MB'
        : sizeKB + ' KB';

      this.setData({
        stitching: false,
        resultUrl: tempPath,
        resultSize: `${canvasW} × ${canvasH} px / ${sizeLabel}`
      });
      wx.hideLoading();
      wx.showToast({ title: '拼接完成', icon: 'success' });
      this._stitching = false;

    } catch (err) {
      console.error('拼接失败:', err);
      this.setData({ stitching: false });
      this._stitching = false;
      wx.hideLoading();
      wx.showToast({ title: '拼接失败: ' + err.message, icon: 'none' });
    }
  },

  // ── 保存到相册 ──
  async onSave() {
    const { resultUrl } = this.data;
    if (!resultUrl) {
      wx.showToast({ title: '请先点击拼接', icon: 'none' });
      return;
    }

    const auth = await new Promise(resolve => {
      wx.authorize({
        scope: 'scope.writePhotosAlbum',
        success: () => resolve(true),
        fail: () => resolve(false)
      });
    });

    if (!auth) {
      wx.showModal({
        title: '需要相册权限',
        content: '请前往设置开启相册写入权限',
        confirmText: '去设置',
        success: (r) => { if (r.confirm) wx.openSetting(); }
      });
      return;
    }

    wx.saveImageToPhotosAlbum({
      filePath: resultUrl,
      success: () => wx.showToast({ title: '已保存到相册', icon: 'success' }),
      fail: () => wx.showToast({ title: '保存失败', icon: 'none' })
    });
  },

  // ── 清空重选 ──
  onReset() {
    this.setData({
      images: [],
      imageInfos: [],
      resultUrl: '',
      resultSize: '',
      canvasW: 1,
      canvasH: 1
    });
  },

  // ── 分享 ──
  onShareAppMessage() {
    const count = this.data.images.length;
    return {
      title: count > 0 ? `图片拼接 — 已拼接 ${count} 张图片` : '图片拼接 — 多图拼接工具',
      path: '/pages/imagestitch/imagestitch'
    };
  },

  onShareTimeline() {
    return { title: '图片拼接 — 多图拼接工具' };
  }
});
