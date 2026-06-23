// pages/index/index.js
const { getCategoryColor } = require('../../utils/common');
const storage = require('../../utils/storage');
const { CATEGORIES } = require('../../utils/tools-data');

Page({
  data: {
    categories: [],
    keyword: '',
    allCategories: CATEGORIES,
    recentTools: []
  },

  onLoad() {
    this.processCategories();
    this._loadRecentTools();
  },

  onShow() {
    this.processCategories();
    this._loadRecentTools();
  },

  _loadRecentTools() {
    try {
      this.setData({ recentTools: storage.getRecentTools(8) });
    } catch (e) {
      this.setData({ recentTools: [] });
    }
  },

  onRecentTap(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({ url });
    }
  },

  onToolTap(e) {
    const { url, name, icon, category } = e.currentTarget.dataset;
    if (url) {
      // 保存到最近使用
      storage.addHistory({ name, icon, url, category });
      this._loadRecentTools();
      wx.navigateTo({ url });
    }
  },

  onToolLongPress(e) {
    const { name, url, icon, category } = e.currentTarget.dataset;
    // 收藏功能 — 使用 storage 工具统一管理
    const isFav = storage.toggleFavorite({ name, icon, url, category });
    if (isFav) {
      wx.showToast({ title: '⭐ 已收藏「' + name + '」', icon: 'none' });
    }
    this.processCategories();
  },

  processCategories() {
    const colors = {
      '生活常用': '#71A5FF',
      '图片处理': '#F5A623',
      '文本工具': '#34C77B',
      '趣味娱乐': '#F06292',
      '开发者工具': '#9B7BFF'
    };

    const bgColors = {
      '生活常用': '#EBF2FF',
      '图片处理': '#FEF5E7',
      '文本工具': '#E8F8F0',
      '趣味娱乐': '#FDE8F0',
      '开发者工具': '#F0ECFF'
    };

    const favList = storage.getFavorites();
    const favNames = favList.map(t => t.name);

    const categories = CATEGORIES.map(cat => ({
      ...cat,
      indicatorColor: colors[cat.name] || '#6B7280',
      tools: cat.tools.map(tool => ({
        ...tool,
        category: cat.name,
        bgColor: bgColors[cat.name] || '#F3F4F6',
        isFavorite: favNames.includes(tool.name)
      }))
    }));

    this.setData({ categories });
  },

  onSearch(e) {
    const keyword = e.detail.value.toLowerCase().trim();
    this.setData({ keyword });

    if (!keyword) {
      this.processCategories();
      return;
    }

    // 过滤工具
    const filtered = CATEGORIES.map(cat => {
      const tools = cat.tools.filter(t => 
        t.name.toLowerCase().includes(keyword)
      );
      return { ...cat, tools };
    }).filter(cat => cat.tools.length > 0);

    this.setData({ categories: filtered });
  },

  onClearSearch() {
    this.setData({ keyword: '' });
    this.processCategories();
  },

  onShareAppMessage() {
    return {
      title: '万能工具箱 - ' + CATEGORIES.reduce((s, c) => s + c.tools.length, 0) + '款实用工具即开即用',
      path: '/pages/index/index'
    };
  },

  onShareTimeline() {
    return {
      title: '万能工具箱 - ' + CATEGORIES.reduce((s, c) => s + c.tools.length, 0) + '款实用工具即开即用'
    };
  }
});
