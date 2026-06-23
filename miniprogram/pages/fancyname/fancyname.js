// pages/fancyname/fancyname.js
const FEATURES=[
  {icon:'✨',title:'花式装饰',desc:'翅膀、星星、花朵等多种装饰风格'},
  {icon:'📝',title:'实时预览',desc:'输入名字即时显示花式效果'},
  {icon:'📋',title:'一键复制',desc:'点击即可复制喜欢的昵称'},
  {icon:'🎨',title:'多种风格',desc:'支持10种以上装饰风格选择'}
];
const DECO=[
  {label:'翅膀',pre:'\uA9C1',suf:'\uA9C2'},
  {label:'皇冠',pre:'\u265B ',suf:' \u265B'},
  {label:'花朵',pre:'\u273F ',suf:' \u273F'},
  {label:'星星',pre:'\u2605 ',suf:' \u2605'},
  {label:'爱心',pre:'\u2665 ',suf:' \u2665'},
  {label:'雪花',pre:'\u2744 ',suf:' \u2744'},
  {label:'音符',pre:'\u266B ',suf:' \u266A'},
  {label:'方框',pre:'\u3010',suf:'\u3011'},
  {label:'闪电',pre:'\u26A1 ',suf:' \u26A1'},
  {label:'樱花',pre:'\u2740 ',suf:' \u2740'},
  {label:'太极',pre:'\u262F ',suf:' \u262F'},
  {label:'钻石',pre:'\u25C6 ',suf:' \u25C6'}
];
Page({data:{name:'',styles:[],features:FEATURES},
onInput(e){const n=e.detail.value;this.setData({name:n,styles:DECO.map(d=>({label:d.label,result:d.pre+n+d.suf}))});},
onCopy(e){wx.setClipboardData({data:e.currentTarget.dataset.text,success:()=>wx.showToast({title:'已复制'})});}});
