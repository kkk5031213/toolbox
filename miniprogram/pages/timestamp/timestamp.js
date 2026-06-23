// pages/timestamp/timestamp.js
const FEATURES=[
  {icon:'⏰',title:'实时时钟',desc:'显示当前时间戳，每秒更新'},
  {icon:'🔄',title:'双向转换',desc:'时间戳转日期、日期转时间戳'},
  {icon:'📏',title:'多单位',desc:'支持秒级和毫秒级时间戳'},
  {icon:'🌍',title:'多格式',desc:'北京时间/UTC/ISO 8601 多格式显示'}
];
Page({
  data:{nowTimestamp:0,nowDate:'',mode:'ts2date',tsInput:'',tsUnit:'s',dateInput:'',convertResult:null,features:FEATURES},
  onLoad(){this._updateNow();this._timer=setInterval(()=>this._updateNow(),1000);},
  onUnload(){clearInterval(this._timer);},
  onMode(e){this.setData({mode:e.currentTarget.dataset.m,convertResult:null});},
  onTsInput(e){this.setData({tsInput:e.detail.value});this._ts2date();},
  onTsUnit(e){this.setData({tsUnit:e.currentTarget.dataset.u});this._ts2date();},
  onDateInput(e){this.setData({dateInput:e.detail.value});this._date2ts();},
  _updateNow(){
    const now=Math.floor(Date.now()/1000);
    const d=new Date();
    this.setData({nowTimestamp:now,nowDate:this._fmtDate(d)});
  },
  _ts2date(){
    const ts=parseInt(this.data.tsInput);if(isNaN(ts))return;
    const ms=this.data.tsUnit==='ms'?ts:ts*1000;
    const d=new Date(ms);
    this.setData({convertResult:[
      {label:'北京时间',value:this._fmtDate(d)},
      {label:'UTC时间',value:d.toISOString().replace('T',' ').substring(0,19)},
      {label:'ISO 8601',value:d.toISOString()}
    ]});
  },
  _date2ts(){
    const d=new Date(this.data.dateInput+'T00:00:00');
    const ts=Math.floor(d.getTime()/1000);
    this.setData({convertResult:[
      {label:'秒级时间戳',value:String(ts)},
      {label:'毫秒级时间戳',value:String(ts*1000)}
    ]});
  },
  _fmtDate(d){
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0');
  }
});
