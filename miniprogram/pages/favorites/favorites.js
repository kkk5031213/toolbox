const storage = require('../../utils/storage');
const { showConfirm } = require('../../utils/common');
const { ALL_TOOLS } = require('../../utils/tools-data');

Page({
  data: {
    favorites: []
  },

  onShow() {
    this._migrateOldFavorites();
    this.loadFavorites();
  },

  // 迁移旧数据（从 'favorites' key 下的字符串数组 迁移到 'toolbox_favorites' 下的对象数组）
  _migrateOldFavorites() {
    try {
      const oldNames = wx.getStorageSync('favorites') || [];
      if (oldNames.length > 0) {
        const currentFavs = storage.getFavorites();
        const currentNames = currentFavs.map(t => t.name);
        let migrated = 0;
        oldNames.forEach(name => {
          if (!currentNames.includes(name)) {
            const tool = ALL_TOOLS.find(t => t.name === name);
            if (tool) {
              storage.addFavorite(tool);
              migrated++;
            }
          }
        });
        // 清除旧数据
        wx.removeStorageSync('favorites');
        if (migrated > 0) {
          console.log('已迁移 ' + migrated + ' 个旧收藏');
        }
      }
    } catch (e) {
      console.error('迁移旧收藏数据失败:', e);
    }
  },

  loadFavorites() {
    this.setData({
      favorites: storage.getFavorites()
    });
  },

  onToolTap(e) {
    const { url, name, icon, category } = e.currentTarget.dataset;
    if (url) {
      storage.addHistory({ name, icon, url, category });
      wx.navigateTo({ url });
    }
  },

  onToolLongPress(e) {
    const { name, icon, url, category } = e.currentTarget.dataset;
    const isFav = storage.toggleFavorite({ name, icon, url, category });
    if (!isFav) {
      wx.showToast({ title: '已取消收藏', icon: 'none' });
    }
    // 实时刷新列表
    this.loadFavorites();
  },

  async onClearAll() {
    if (this.data.favorites.length === 0) return;
    
    const confirmed = await showConfirm('清空收藏', '确定要清空所有收藏的工具吗？');
    if (confirmed) {
      wx.setStorageSync('toolbox_favorites', []);
      this.setData({ favorites: [] });
      wx.showToast({ title: '已清空', icon: 'success' });
    }
  },

  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  onShareAppMessage() {
    return {
      title: '万能工具箱 - 我收藏的实用工具',
      path: '/pages/index/index'
    };
  }
});
