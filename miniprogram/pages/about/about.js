Page({
  data: {
    version: '1.0.0',
    year: new Date().getFullYear()
  },

  onShareAppMessage() {
    return {
      title: '万能工具箱 - 41款实用工具即开即用',
      path: '/pages/index/index'
    };
  }
});
