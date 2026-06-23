// pages/qrscan/qrscan.js
const FEATURES=[
  {icon:'📷',title:'扫码识别',desc:'支持二维码和条形码扫描'},
  {icon:'🖼️',title:'相册识别',desc:'支持从相册选择图片识别'},
  {icon:'🔗',title:'链接识别',desc:'自动识别网址并提供打开'},
  {icon:'📋',title:'一键复制',desc:'扫描结果一键复制到剪贴板'}
];
Page({
  data: {
    features: FEATURES,
    result: '',
    isUrl: false
  },

  // 扫描二维码（微信原生界面支持从相册选择）
  onScan() {
    wx.scanCode({
      scanType: ['qrCode', 'barCode'],
      onlyFromCamera: false,
      success: (res) => {
        this._handleResult(res.result);
      },
      fail: (err) => {
        if (err.errMsg !== 'scanCode:fail cancel') {
          wx.showToast({ title: '扫描失败', icon: 'none' });
        }
      }
    });
  },

  // 从相册选择（已注释，微信原生扫描界面支持）
  // onChooseImage() {
  //   wx.scanCode({
  //     scanType: ['qrCode', 'barCode'],
  //     onlyFromCamera: false,
  //     success: (res) => {
  //       this._handleResult(res.result);
  //     },
  //     fail: (err) => {
  //       if (err.errMsg !== 'scanCode:fail cancel') {
  //         wx.showToast({ title: '未识别到二维码', icon: 'none' });
  //       }
  //     }
  //   });
  // },

  // 处理扫描结果
  _handleResult(result) {
    if (!result) {
      wx.showToast({ title: '未识别到内容', icon: 'none' });
      return;
    }
    this.setData({
      result: result,
      isUrl: /^https?:\/\//i.test(result)
    });
  },

  // 复制内容
  onCopy() {
    wx.setClipboardData({
      data: this.data.result,
      success: () => wx.showToast({ title: '已复制' })
    });
  },

  // 打开链接
  onOpenUrl() {
    wx.setClipboardData({
      data: this.data.result,
      success: () => {
        wx.showToast({ title: '链接已复制，请在浏览器打开', icon: 'none' });
      }
    });
  }
});
