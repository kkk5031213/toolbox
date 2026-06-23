const storage = require('../../utils/storage');

Component({
  properties: {
    name: { type: String, value: '' },
    icon: { type: String, value: '' },
    url: { type: String, value: '' },
    category: { type: String, value: '' },
    bgColor: { type: String, value: '#EBF5FF' }
  },

  data: {
    isFavorite: false
  },

  lifetimes: {
    attached() {
      this.checkFavorite();
    }
  },

  pageLifetimes: {
    show() {
      this.checkFavorite();
    }
  },

  methods: {
    checkFavorite() {
      this.setData({
        isFavorite: storage.isFavorite(this.data.name)
      });
    },

    onTap() {
      const { url, name, icon, category } = this.data;
      if (url) {
        // 记录使用历史
        storage.addHistory({ name, icon, url, category });
        wx.navigateTo({ url });
      } else {
        wx.showToast({ title: '即将上线', icon: 'none' });
      }
    },

    onLongPress() {
      const { name, icon, url, category } = this.data;
      const tool = { name, icon, url, category };
      const newState = storage.toggleFavorite(tool);
      this.setData({ isFavorite: newState });
    }
  }
});
