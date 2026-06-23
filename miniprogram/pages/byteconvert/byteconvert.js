// pages/byteconvert/byteconvert.js
const FEATURES=[
  {icon:'💾',title:'单位换算',desc:'B/KB/MB/GB/TB 自由转换'},
  {icon:'📐',title:'双标准',desc:'支持 1024 二进制和 1000 十进制'},
  {icon:'📋',title:'一键复制',desc:'点击复制换算结果'},
  {icon:'⚡',title:'实时计算',desc:'输入即时显示所有单位结果'}
];
Page({data:{features:FEATURES,input:'',unitIdx:1,units:['B','KB','MB','GB','TB'],useBinary:true,results:null},
onInput(e){this.setData({input:e.detail.value});this._convert();},
onUnitChange(e){this.setData({unitIdx:e.detail.value});this._convert();},
onBinary(){this.setData({useBinary:true});this._convert();},
onDecimal(){this.setData({useBinary:false});this._convert();},
onCopy(e){wx.setClipboardData({data:e.currentTarget.dataset.v,success:()=>wx.showToast({title:'已复制'})});},
_convert(){
  const val=parseFloat(this.data.input);if(isNaN(val))return;
  const base=this.data.useBinary?1024:1000;
  const bytes=val*Math.pow(base,this.data.unitIdx);
  const results=this.data.units.map((u,i)=>{
    const v=bytes/Math.pow(base,i);
    return{unit:u,value:v<0.001?v.toExponential(6):String(Math.round(v*1e8)/1e8),active:i===this.data.unitIdx};
  });
  this.setData({results});
}});
