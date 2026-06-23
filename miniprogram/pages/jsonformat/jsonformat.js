// pages/jsonformat/jsonformat.js
const FEATURES=[
  {icon:'📝',title:'格式化',desc:'JSON 文本美化缩进显示'},
  {icon:'🗜️',title:'压缩',desc:'一键压缩为单行 JSON'},
  {icon:'✅',title:'校验',desc:'自动检测 JSON 格式是否有效'},
  {icon:'📋',title:'复制',desc:'格式化结果一键复制'}
];
Page({data:{features:FEATURES,input:'',result:'',valid:false,lineCount:0,charCount:0},
onInput(e){this.setData({input:e.detail.value});},
onFormat(){
  try{
    const obj=JSON.parse(this.data.input);
    const result=JSON.stringify(obj,null,2);
    this.setData({result,valid:true,lineCount:result.split('\n').length,charCount:result.length});
  }catch(e){
    this.setData({result:'',valid:false,lineCount:0,charCount:0});
    wx.showToast({title:'JSON格式无效',icon:'none'});
  }
},
onMinify(){
  try{
    const obj=JSON.parse(this.data.input);
    const result=JSON.stringify(obj);
    this.setData({result,valid:true,lineCount:1,charCount:result.length});
  }catch(e){wx.showToast({title:'JSON格式无效',icon:'none'});}
},
onCopy(){wx.setClipboardData({data:this.data.result,success:()=>wx.showToast({title:'已复制'})});}});
