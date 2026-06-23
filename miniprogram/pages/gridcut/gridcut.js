// pages/gridcut/gridcut.js
// 九宫格切图 — Canvas 2D 真实切割

// ── 网格选项 ──
const GRID_OPTIONS = [
  { label: '2×2', cols: 2, rows: 2, icon: '▦' },
  { label: '3×3', cols: 3, rows: 3, icon: '▩' },
  { label: '4×4', cols: 4, rows: 4, icon: '⊞' },
  { label: '2×3', cols: 2, rows: 3, icon: '⊟' },
  { label: '3×2', cols: 3, rows: 2, icon: '⊠' }
];

// 功能介绍
const FEATURES = [
  { icon: '✂️', title: '精确切割', desc: 'Canvas 2D 引擎逐格切割，输出独立图片' },
  { icon: '🔢', title: '多种网格', desc: '支持 2×2、3×3、4×4 及自定义行列数' },
  { icon: '💾', title: '批量保存', desc: '一键保存全部切割图片到手机相册' },
  { icon: '🖼️', title: '实时预览', desc: '选择网格后即时预览切割效果' }
];

// 用途介绍
const USE_CASES = [
  { icon: '📱', title: '朋友圈九宫格', desc: '将一张图切成 9 格，发朋友圈时自动拼成大图' },
  { icon: '🎨', title: '创意拼图', desc: '2×2、4×4 等多种拼法，打造独特视觉效果' },
  { icon: '📐', title: '均分切片', desc: '长图/海报等分成多份，方便分页展示' }
];

// ── 格式化文件大小 ──
function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

Page({
  data: {
    imageUrl: '',
    imageInfo: null,       // { width, height, size }
    gridOptions: GRID_OPTIONS,
    features: FEATURES,
    useCases: USE_CASES,
    gridLabel: '3×3',
    cols: 3,
    rows: 3,
    gap: 0,                // 格子间距 px
    cells: [],             // 预览用数据
    cutting: false,
    cutDone: false         // 是否已完成切割
  },

  // ── 选择图片 ──
  onChooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['original'],
      success: (res) => {
        const tempPath = res.tempFiles[0].tempFilePath;
        const file = res.tempFiles[0];
        wx.getImageInfo({
          src: tempPath,
          success: (info) => {
            this.setData({
              imageUrl: tempPath,
              imageInfo: {
                width: info.width,
                height: info.height,
                size: formatSize(file.size)
              },
              cutDone: false,
              cells: []
            });
            this._buildCells();
          }
        });
      }
    });
  },

  // ── 切换网格 ──
  onGrid(e) {
    const idx = e.currentTarget.dataset.idx;
    const opt = GRID_OPTIONS[idx];
    this.setData({
      cols: opt.cols,
      rows: opt.rows,
      gridLabel: opt.label,
      cutDone: false,
      cells: []
    });
    this._buildCells();
  },

  // ── 间距调整 ──
  onGapChanging(e) {
    this.setData({ gap: parseInt(e.detail.value) || 0 });
  },

  onGapChange(e) {
    this.setData({ gap: parseInt(e.detail.value) || 0, cutDone: false });
    this._buildCells();
  },

  // ── 构建预览格子 ──
  _buildCells() {
    const { cols, rows } = this.data;
    const total = cols * rows;
    const cells = [];
    for (let i = 0; i < total; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      cells.push({
        index: i,
        col, row,
        // background-position 百分比（配合 background-size: cols*100% rows*100%）
        bgPosX: cols > 1 ? (col / (cols - 1)) * 100 : 0,
        bgPosY: rows > 1 ? (row / (rows - 1)) * 100 : 0
      });
    }
    this.setData({ cells });
  },

  // ── Canvas 真实切割 ──
  async onCutAll() {
    const { imageUrl, imageInfo, cols, rows, gap } = this.data;
    if (!imageUrl || !imageInfo) return;

    this.setData({ cutting: true });
    wx.showLoading({ title: '切割中...' });

    try {
      const srcW = imageInfo.width;
      const srcH = imageInfo.height;
      const cellW = Math.floor(srcW / cols);
      const cellH = Math.floor(srcH / rows);
      const paths = [];

      // ① 创建临时 Canvas 用于加载源图
      const loadCanvas = wx.createOffscreenCanvas({ type: '2d', width: 1, height: 1 });
      const img = loadCanvas.createImage();

      // ② 等待图片加载完成
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const sx = col * cellW;
          const sy = row * cellH;
          const sw = (col === cols - 1) ? srcW - sx : cellW;
          const sh = (row === rows - 1) ? srcH - sy : cellH;

          // 应用间距（百分比缩放）
          const gapRatio = gap / 100;
          const gapX = Math.floor(sw * gapRatio / 2);
          const gapY = Math.floor(sh * gapRatio / 2);
          const finalW = sw - gapX * 2;
          const finalH = sh - gapY * 2;

          if (finalW < 10 || finalH < 10) continue;

          // 创建离屏 Canvas
          const canvas = wx.createOffscreenCanvas({
            type: '2d',
            width: finalW,
            height: finalH
          });
          const ctx = canvas.getContext('2d');

          // 绘制切割区域（使用已加载的 Image 对象）
          ctx.drawImage(
            img,
            sx + gapX, sy + gapY, finalW, finalH,  // 源区域
            0, 0, finalW, finalH                      // 目标区域
          );

          // 导出图片
          const tempPath = await new Promise((resolve, reject) => {
            wx.canvasToTempFilePath({
              canvas,
              x: 0, y: 0,
              width: finalW,
              height: finalH,
              destWidth: finalW,
              destHeight: finalH,
              fileType: 'jpg',
              quality: 0.95,
              success: r => resolve(r.tempFilePath),
              fail: reject
            });
          });

          paths.push({
            path: tempPath,
            label: `第${row * cols + col + 1}格`,
            width: finalW,
            height: finalH
          });
        }
      }

      this.setData({ cutting: false, cutDone: true, cutPaths: paths });
      wx.hideLoading();

      wx.showToast({
        title: `已切割 ${paths.length} 张图片`,
        icon: 'none',
        duration: 1500
      });
    } catch (err) {
      console.error('切割失败:', err);
      this.setData({ cutting: false });
      wx.hideLoading();
      wx.showToast({ title: '切割失败', icon: 'none' });
    }
  },

  // ── 保存全部到相册 ──
  async onSaveAll() {
    const paths = this.data.cutPaths;
    if (!paths || paths.length === 0) {
      wx.showToast({ title: '请先点击切割', icon: 'none' });
      return;
    }

    // 检查相册权限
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

    wx.showLoading({ title: '保存中...' });
    let saved = 0;
    for (const item of paths) {
      try {
        await new Promise((resolve, reject) => {
          wx.saveImageToPhotosAlbum({
            filePath: item.path,
            success: resolve,
            fail: reject
          });
        });
        saved++;
      } catch (e) {
        console.warn('保存失败:', item.label, e);
      }
    }
    wx.hideLoading();
    wx.showToast({
      title: `已保存 ${saved}/${paths.length} 张`,
      icon: 'none',
      duration: 1500
    });
  },

  // ── 重新选择 ──
  onReset() {
    this.setData({
      imageUrl: '',
      imageInfo: null,
      cells: [],
      cutDone: false,
      cutPaths: null
    });
  },

  // ── 分享 ──
  onShareAppMessage() {
    const { imageInfo, gridLabel } = this.data;
    return {
      title: imageInfo ? `九宫格切图 ${gridLabel} 已切割完成` : '九宫格切图 — 一键切割图片',
      path: '/pages/gridcut/gridcut'
    };
  },

  onShareTimeline() {
    return { title: '九宫格切图 — 一键切割图片' };
  }
});
