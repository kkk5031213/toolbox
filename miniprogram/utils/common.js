/**
 * 万能工具箱 - 公共工具函数
 */

/**
 * 防抖
 * @param {Function} fn 目标函数
 * @param {Number} delay 延迟毫秒数
 */
const debounce = (fn, delay = 300) => {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

/**
 * 节流
 * @param {Function} fn 目标函数
 * @param {Number} interval 间隔毫秒数
 */
const throttle = (fn, interval = 300) => {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
};

/**
 * 复制文本到剪贴板
 * @param {String} text 要复制的文本
 * @param {String} toast 提示文字
 */
const copyText = (text, toast = '已复制') => {
  wx.setClipboardData({
    data: String(text),
    success: () => {
      wx.showToast({ title: toast, icon: 'success' });
    }
  });
};

/**
 * 生成指定范围随机整数
 * @param {Number} min 最小值
 * @param {Number} max 最大值
 */
const randomInt = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * 格式化日期
 * @param {Date} date 日期对象
 * @param {String} fmt 格式字符串
 */
const formatDate = (date, fmt = 'YYYY-MM-DD') => {
  const d = date instanceof Date ? date : new Date(date);
  const map = {
    'YYYY': d.getFullYear(),
    'MM': String(d.getMonth() + 1).padStart(2, '0'),
    'DD': String(d.getDate()).padStart(2, '0'),
    'HH': String(d.getHours()).padStart(2, '0'),
    'mm': String(d.getMinutes()).padStart(2, '0'),
    'ss': String(d.getSeconds()).padStart(2, '0')
  };
  let result = fmt;
  Object.keys(map).forEach(key => {
    result = result.replace(key, map[key]);
  });
  return result;
};

/**
 * 显示确认对话框
 * @param {String} title 标题
 * @param {String} content 内容
 */
const showConfirm = (title, content) => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      success: (res) => resolve(res.confirm)
    });
  });
};

/**
 * 获取系统状态栏高度
 */
const getStatusBarHeight = () => {
  const { statusBarHeight } = wx.getWindowInfo();
  return statusBarHeight || 20;
};

/**
 * 工具分类配色方案
 */
const CATEGORY_COLORS = {
  '生活常用': { bg: '#EBF2FF', icon: '#71A5FF', text: '#2563EB' },
  '图片处理': { bg: '#FEF5E7', icon: '#F5A623', text: '#B45309' },
  '文本工具': { bg: '#E8F8F0', icon: '#34C77B', text: '#047857' },
  '趣味娱乐': { bg: '#FDE8F0', icon: '#F06292', text: '#BE185D' },
  '开发者工具': { bg: '#F0ECFF', icon: '#9B7BFF', text: '#6D28D9' }
};

/**
 * 获取分类颜色
 * @param {String} categoryName 分类名称
 */
const getCategoryColor = (categoryName) => {
  return CATEGORY_COLORS[categoryName] || { bg: '#F3F4F6', icon: '#6B7280', text: '#374151' };
};

module.exports = {
  debounce,
  throttle,
  copyText,
  randomInt,
  formatDate,
  showConfirm,
  getStatusBarHeight,
  getCategoryColor,
  CATEGORY_COLORS
};
