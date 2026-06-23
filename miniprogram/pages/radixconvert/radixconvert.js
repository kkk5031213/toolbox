// pages/radixconvert/radixconvert.js
const FEATURES=[
  {icon:'🔄',title:'进制互转',desc:'二/八/十/十六进制互相转换'},
  {icon:'📋',title:'一键复制',desc:'点击即可复制转换结果'},
  {icon:'🔢',title:'多格式',desc:'显示 0b/0o/0x 前缀标准格式'},
  {icon:'⚡',title:'实时转换',desc:'输入即时显示结果'}
];
Page({data:{features:FEATURES,input:'',baseIdx:0,bases:['十进制','二进制','八进制','十六进制'],results:null},
onInput(e){this.setData({input:e.detail.value});this._convert();},
onBaseChange(e){this.setData({baseIdx:e.detail.value});this._convert();},
onCopy(e){wx.setClipboardData({data:e.currentTarget.dataset.v,success:()=>wx.showToast({title:'已复制'})});},
_convert(){
  const{input,baseIdx}=this.data;if(!input)return;
  const baseMap=[10,2,8,16];const base=baseMap[baseIdx];
  try{
    const num=parseInt(input,base);if(isNaN(num))return;
    this.setData({results:[
      {label:'二进制',value:'0b'+num.toString(2),active:baseIdx===1},
      {label:'八进制',value:'0o'+num.toString(8),active:baseIdx===2},
      {label:'十进制',value:String(num),active:baseIdx===0},
      {label:'十六进制',value:'0x'+num.toString(16).toUpperCase(),active:baseIdx===3}
    ]});
  }catch(e){this.setData({results:null});}
}});
