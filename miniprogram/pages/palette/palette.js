// pages/palette/palette.js
const FEATURES=[
  {icon:'🎨',title:'RGB调色',desc:'红绿蓝三通道滑块调色'},
  {icon:'🔤',title:'多格式',desc:'支持 HEX 和 HSL 颜色格式'},
  {icon:'👁️',title:'实时预览',desc:'调色即时显示颜色效果'},
  {icon:'📋',title:'一键复制',desc:'点击复制颜色代码'}
];
Page({data:{r:113,g:165,b:255,hex:'#71A5FF',hsl:'218°,100%,72%',features:FEATURES},
onR(e){this.setData({r:e.detail.value});this._update();},
onG(e){this.setData({g:e.detail.value});this._update();},
onB(e){this.setData({b:e.detail.value});this._update();},
_update(){const{r,g,b}=this.data;const hex='#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0').toUpperCase()).join('');
const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/510;let s=0,h=0;
if(max!==min){const d=max-min;s=l>0.5?d/(510-max-min):d/(max+min);if(max===r)h=(g-b)/d+(g<b?6:0);else if(max===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;}
this.setData({hex,hsl:Math.round(h)+'°,'+Math.round(s*100)+'%,'+Math.round(l*100)+'%'});}});
