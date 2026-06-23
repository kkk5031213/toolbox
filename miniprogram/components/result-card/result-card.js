const { copyText } = require('../../utils/common');

Component({
  properties: {
    title: { type: String, value: '' },
    showResult: { type: Boolean, value: false },
    copyable: { type: Boolean, value: false },
    copyText: { type: String, value: '' }
  },

  methods: {
    onCopy() {
      const text = this.data.copyText;
      if (text) {
        copyText(text);
      }
    }
  }
});
