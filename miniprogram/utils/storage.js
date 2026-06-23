/**
 * 万能工具箱 - 本地存储管理
 */

const KEYS = {
  FAVORITES: 'toolbox_favorites',
  HISTORY: 'toolbox_history',
  SETTINGS: 'toolbox_settings'
};

// ========== 收藏管理 ==========

/**
 * 获取收藏列表
 * @returns {Array} 收藏的工具列表
 */
const getFavorites = () => {
  try {
    return wx.getStorageSync(KEYS.FAVORITES) || [];
  } catch (e) {
    return [];
  }
};

/**
 * 添加收藏
 * @param {Object} tool 工具对象 { name, icon, url, category }
 * @returns {Array} 更新后的收藏列表
 */
const addFavorite = (tool) => {
  const list = getFavorites();
  if (!list.find(t => t.name === tool.name)) {
    list.unshift({
      ...tool,
      favoriteTime: Date.now()
    });
    wx.setStorageSync(KEYS.FAVORITES, list);
    wx.showToast({ title: '已收藏', icon: 'success' });
  } else {
    wx.showToast({ title: '已收藏过了', icon: 'none' });
  }
  return list;
};

/**
 * 移除收藏
 * @param {String} toolName 工具名称
 * @returns {Array} 更新后的收藏列表
 */
const removeFavorite = (toolName) => {
  const list = getFavorites().filter(t => t.name !== toolName);
  wx.setStorageSync(KEYS.FAVORITES, list);
  wx.showToast({ title: '已取消收藏', icon: 'none' });
  return list;
};

/**
 * 清空收藏（不带 toast，由调用方决定提示）
 */
const clearFavorites = () => {
  wx.setStorageSync(KEYS.FAVORITES, []);
};

/**
 * 切换收藏状态
 * @param {Object} tool 工具对象
 * @returns {Boolean} 是否已收藏
 */
const toggleFavorite = (tool) => {
  if (isFavorite(tool.name)) {
    removeFavorite(tool.name);
    return false;
  } else {
    addFavorite(tool);
    return true;
  }
};

/**
 * 是否已收藏
 * @param {String} toolName 工具名称
 * @returns {Boolean}
 */
const isFavorite = (toolName) => {
  return getFavorites().some(t => t.name === toolName);
};

// ========== 使用历史 ==========

/**
 * 获取使用历史
 * @returns {Array}
 */
const getHistory = () => {
  try {
    return wx.getStorageSync(KEYS.HISTORY) || [];
  } catch (e) {
    return [];
  }
};

/**
 * 记录使用历史
 * @param {Object} tool 工具对象
 */
const addHistory = (tool) => {
  let list = getHistory();
  // 去重
  list = list.filter(t => t.name !== tool.name);
  list.unshift({
    name: tool.name,
    icon: tool.icon,
    url: tool.url,
    category: tool.category,
    useTime: Date.now()
  });
  // 最多保留50条
  if (list.length > 50) list = list.slice(0, 50);
  wx.setStorageSync(KEYS.HISTORY, list);
};

/**
 * 清空使用历史
 */
const clearHistory = () => {
  wx.setStorageSync(KEYS.HISTORY, []);
  wx.showToast({ title: '已清空', icon: 'success' });
};

/**
 * 获取最近使用的工具
 * @param {Number} count 数量
 * @returns {Array}
 */
const getRecentTools = (count = 8) => {
  return getHistory().slice(0, count);
};

// ========== 设置管理 ==========

/**
 * 获取设置
 */
const getSettings = () => {
  try {
    return wx.getStorageSync(KEYS.SETTINGS) || {};
  } catch (e) {
    return {};
  }
};

/**
 * 更新设置
 * @param {Object} settings 设置项
 */
const updateSettings = (settings) => {
  const current = getSettings();
  wx.setStorageSync(KEYS.SETTINGS, { ...current, ...settings });
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
  clearFavorites,
  toggleFavorite,
  isFavorite,
  getHistory,
  addHistory,
  clearHistory,
  getRecentTools,
  getSettings,
  updateSettings
};
