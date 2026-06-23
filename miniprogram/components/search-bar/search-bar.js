const { debounce } = require('../../utils/common');

Component({
  properties: {
    placeholder: { type: String, value: '搜索工具' },
    value: { type: String, value: '' }
  },

  data: {
    focused: false
  },

  lifetimes: {
    attached() {
      // 创建防抖版本的搜索
      this._debouncedSearch = debounce((value) => {
        this.triggerEvent('search', { value });
      }, 200);
    }
  },

  methods: {
    onInput(e) {
      const value = e.detail.value;
      this.setData({ value });
      this._debouncedSearch(value);
    },

    onFocus() {
      this.setData({ focused: true });
      this.triggerEvent('focus');
    },

    onBlur() {
      this.setData({ focused: false });
      this.triggerEvent('blur');
    },

    onClear() {
      this.setData({ value: '' });
      this.triggerEvent('search', { value: '' });
      this.triggerEvent('clear');
    }
  }
});
