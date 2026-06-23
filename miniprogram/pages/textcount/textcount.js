// pages/textcount/textcount.js
// 字数统计

const FEATURES = [
  { icon: '📊', title: '多维统计', desc: '字符、字数、行数、段落数一目了然' },
  { icon: '🔤', title: '分类识别', desc: '自动区分中文、英文、数字、标点' },
  { icon: '📋', title: '一键复制', desc: '快速复制文本内容到剪贴板' },
  { icon: '📏', title: '实时统计', desc: '输入即统计，结果实时更新' }
];

Page({
  data: {
    features: FEATURES,
    text: '',
    stats: {
      total: 0,
      noSpace: 0,
      chinese: 0,
      english: 0,
      numbers: 0,
      punctuation: 0,
      lines: 0,
      paragraphs: 0
    }
  },

  onInput(e) {
    const t = e.detail.value;
    this._updateStats(t);
  },

  onClear() {
    this.setData({ text: '' });
    this._updateStats('');
  },

  onCopy() {
    if (!this.data.text) {
      wx.showToast({ title: '没有文本', icon: 'none' });
      return;
    }
    wx.setClipboardData({
      data: this.data.text,
      success: () => wx.showToast({ title: '已复制' })
    });
  },

  _updateStats(t) {
    if (!t) {
      this.setData({
        text: t,
        stats: { total: 0, noSpace: 0, chinese: 0, english: 0, numbers: 0, punctuation: 0, lines: 0, paragraphs: 0 }
      });
      return;
    }
    const noSpace = t.replace(/\s/g, '');
    const chinese = (t.match(/[\u4e00-\u9fa5]/g) || []).length;
    const english = (t.match(/[a-zA-Z]/g) || []).length;
    const numbers = (t.match(/[0-9]/g) || []).length;
    const punctuation = (t.match(/[^\w\s\u4e00-\u9fa5]|_/g) || []).length;
    const lines = t.split('\n').length;
    const paragraphs = t.split(/\n\s*\n/).filter(p => p.trim()).length || (t.trim() ? 1 : 0);
    this.setData({
      text: t,
      stats: { total: t.length, noSpace: noSpace.length, chinese, english, numbers, punctuation, lines, paragraphs }
    });
  }
});
