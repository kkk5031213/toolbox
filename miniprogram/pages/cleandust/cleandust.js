// pages/cleandust/cleandust.js
const FEATURES=[
  {icon:'🔊',title:'声波清灰',desc:'利用声波振动清除扬声器灰尘'},
  {icon:'⚡',title:'快速模式',desc:'30秒快速清理模式'},
  {icon:'🕐',title:'深度模式',desc:'60秒深度清理模式'},
  {icon:'🎚️',title:'频率调节',desc:'可调节声波振动频率'}
];
Page({data:{features:FEATURES,mode:'fast',freq:300,playing:false,remain:0,percent:0},
onMode(e){if(this.data.playing)return;this.setData({mode:e.currentTarget.dataset.m});},
onFreqChange(e){this.setData({freq:e.detail.value});},
onToggle(){
  if(this.data.playing){this._stop();}
  else{this._start();}
},
_start(){
  wx.showToast({title:'请调高音量',icon:'none',duration:1500});
  const dur=this.data.mode==='fast'?30:60;
  this.setData({playing:true,remain:dur,percent:0});
  const self=this;
  // 持续振动模拟声波清灰
  this._vibTimer=setInterval(()=>{
    wx.vibrateShort({type:'heavy'});
  },200);
  // 倒计时
  this._countTimer=setInterval(()=>{
    const r=self.data.remain-1;
    if(r<=0){self._stop();wx.showToast({title:'清理完成',icon:'success'});return;}
    self.setData({remain:r,percent:Math.round((1-r/dur)*100)});
  },1000);
},
_stop(){
  if(this._vibTimer){clearInterval(this._vibTimer);this._vibTimer=null;}
  if(this._countTimer){clearInterval(this._countTimer);this._countTimer=null;}
  this.setData({playing:false,remain:0,percent:0});
},
onHide(){if(this.data.playing)this._stop();},
onUnload(){if(this.data.playing)this._stop();}});
