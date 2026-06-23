// pages/noise/noise.js
const FEATURES=[
  {icon:'🎤',title:'实时检测',desc:'通过麦克风实时检测环境噪音'},
  {icon:'📊',title:'分贝显示',desc:'显示当前环境分贝值'},
  {icon:'🚦',title:'等级评估',desc:'安静/适中/嘈杂/危险四级评估'},
  {icon:'📈',title:'可视化',desc:'分贝条直观显示噪音强度'}
];
Page({data:{features:FEATURES,db:0,recording:false,levelText:'安静 — 图书馆级别',levelColor:'#34C77B',dbPercent:0,smoothDb:0},
onLoad(){this.recorderManager=wx.getRecorderManager();},
onToggle(){
  if(this.data.recording){this._stop();}
  else{this._start();}
},
_start(){
  const rm=this.recorderManager;
  rm.start({format:'pcm',sampleRate:16000,numberOfChannels:1,frameSize:1,
    onSuccess:()=>{},
    onError:(err)=>{wx.showToast({title:'请授权麦克风权限',icon:'none'});this.setData({recording:false});}
  });
  const self=this;
  this._onFrame=(res)=>{
    if(!res.frameBuffer)return;
    const buf=res.frameBuffer;
    const len=buf.byteLength;
    if(len===0)return;
    const view=new Int16Array(buf);
    let sum=0;
    for(let i=0;i<view.length;i++){sum+=view[i]*view[i];}
    const rms=Math.sqrt(sum/view.length);
    let db=rms>0?Math.round(20*Math.log10(rms/1)):0;
    db=Math.max(0,Math.min(120,db));
    const smooth=Math.round(self.data.smoothDb*0.6+db*0.4);
    let levelText='安静',levelColor='#34C77B';
    if(smooth>80){levelText='危险';levelColor='#EF4444';}
    else if(smooth>60){levelText='嘈杂';levelColor='#F5A623';}
    else if(smooth>30){levelText='适中';levelColor='#71A5FF';}
    self.setData({db:smooth,smoothDb:smooth,levelText,levelColor,dbPercent:Math.min(100,Math.round(smooth/120*100))});
  };
  rm.onFrameRecorded(this._onFrame);
  this.setData({recording:true,smoothDb:0});
},
_stop(){
  this.recorderManager.stop();
  this.setData({recording:false,db:0,dbPercent:0,levelText:'安静 — 图书馆级别',levelColor:'#34C77B',smoothDb:0});
},
onUnload(){if(this.data.recording)this._stop();}});
