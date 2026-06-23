const storage = require('../../utils/storage');
const { showConfirm } = require('../../utils/common');
const { ALL_TOOLS } = require('../../utils/tools-data');

Page({
  data: {
    favoritesCount: 0,
    historyCount: 0,
    toolsCount: ALL_TOOLS.length
  },

  onShow() {
    this.loadStats();
  },

  loadStats() {
    const favorites = storage.getFavorites();
    const history = storage.getHistory();
    this.setData({
      favoritesCount: favorites.length,
      historyCount: history.length
    });
  },

  goFavorites() {
    wx.switchTab({
      url: '/pages/favorites/favorites'
    });
  },

  goHistory() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  async clearCache() {
    const confirmed = await showConfirm('清除缓存', '确定要清除所有缓存数据吗？收藏和历史记录将被清空。');
    if (confirmed) {
      try {
        // 只清工具箱相关数据，不影响其他 storage（如登录态、用户偏好）
        storage.clearFavorites();
        storage.clearHistory();
        this.loadStats();
        wx.showToast({ title: '清除成功', icon: 'success' });
      } catch (e) {
        wx.showToast({ title: '清除失败', icon: 'none' });
      }
    }
  },

  shareApp() {
    // 通过按钮 open-type="share" 触发
  },

  goAbout() {
    wx.switchTab({
      url: '/pages/about/about'
    });
  },

  onShareAppMessage() {
    return {
      title: '万能工具箱 - ' + ALL_TOOLS.length + '款实用工具即开即用',
      path: '/pages/index/index'
    };
  }
});
