// pages/textreplace/textreplace.js
const FEATURES=[
  {icon:'🔄',title:'批量替换',desc:'查找并替换所有匹配内容'},
  {icon:'🔤',title:'大小写',desc:'可选区分大小写匹配'},
  {icon:'📏',title:'全词匹配',desc:'可选仅匹配完整单词'},
  {icon:'📊',title:'匹配统计',desc:'显示替换匹配数量'}
];
Page({data:{features:FEATURES,text:'',find:'',replace:'',caseSensitive:false,wholeWord:false,result:'',matchCount:0},
onTextInput(e){this.setData({text:e.detail.value});},
onFindInput(e){this.setData({find:e.detail.value});},
onReplaceInput(e){this.setData({replace:e.detail.value});},
onCaseSensitive(){this.setData({caseSensitive:!this.data.caseSensitive});},
onWholeWord(){this.setData({wholeWord:!this.data.wholeWord});},
onReplaceAll(){
  const{text,find,replace,caseSensitive,wholeWord}=this.data;
  if(!find||!text){wx.showToast({title:'请输入查找内容',icon:'none'});return;}
  let flags=caseSensitive?'g':'gi';
  let pattern=find.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(wholeWord)pattern='\\b'+pattern+'\\b';
  const regex=new RegExp(pattern,flags);
  const matches=text.match(regex)||[];
  const result=text.replace(regex,replace);
  this.setData({result,matchCount:matches.length});
},
onCopyResult(){wx.setClipboardData({data:this.data.result,success:()=>wx.showToast({title:'已复制'})});}
});
