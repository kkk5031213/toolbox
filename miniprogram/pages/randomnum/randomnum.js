// pages/randomnum/randomnum.js
const FEATURES=[
  {icon:'🎲',title:'随机生成',desc:'指定范围内快速生成随机数'},
  {icon:'🔢',title:'批量生成',desc:'支持一次生成多个随机数'},
  {icon:'🚫',title:'去重模式',desc:'可选不重复随机数'},
  {icon:'📋',title:'一键复制',desc:'结果快速复制到剪贴板'}
];
Page({data:{minStr:'1',maxStr:'100',countStr:'6',min:1,max:100,count:6,noRepeat:true,results:[],features:FEATURES},
onMinInput(e){this.setData({minStr:e.detail.value});},
onMinBlur(e){const v=parseInt(e.detail.value);const n=isNaN(v)?1:v;this.setData({min:n,minStr:String(n)});},
onMaxInput(e){this.setData({maxStr:e.detail.value});},
onMaxBlur(e){const v=parseInt(e.detail.value);const n=isNaN(v)?100:v;this.setData({max:n,maxStr:String(n)});},
onCountInput(e){this.setData({countStr:e.detail.value});},
onCountBlur(e){const v=parseInt(e.detail.value);const n=isNaN(v)?6:v;this.setData({count:n,countStr:String(n)});},
onToggleRepeat(){this.setData({noRepeat:!this.data.noRepeat});},
onGenerate(){
  const{minStr,maxStr,countStr,noRepeat}=this.data;
  const min=parseInt(minStr);const max=parseInt(maxStr);const count=parseInt(countStr);
  if(isNaN(min)||isNaN(max)||isNaN(count)){wx.showToast({title:'请填写完整的参数',icon:'none'});return;}
  if(count<=0){wx.showToast({title:'数量必须大于0',icon:'none'});return;}
  if(min>=max){wx.showToast({title:'最小值必须小于最大值',icon:'none'});return;}
  this.setData({min,max,count});
  const nums=[];const range=max-min+1;
  if(noRepeat&&count>range){wx.showToast({title:'范围太小',icon:'none'});return;}
  while(nums.length<count){const n=Math.floor(Math.random()*range)+min;if(!noRepeat||!nums.includes(n))nums.push(n);}
  this.setData({results:nums});
},
onCopy(){wx.setClipboardData({data:this.data.results.join(', '),success:()=>wx.showToast({title:'已复制'})});}});
