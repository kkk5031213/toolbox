// pages/arrivalsound/arrivalsound.js
const FEATURES=[
  {icon:'💰',title:'到账提醒',desc:'自定义金额到账语音播报'},
  {icon:'🎨',title:'多种风格',desc:'微信/支付宝等多种播报风格'},
  {icon:'📝',title:'自由输入',desc:'输入任意金额生成语音'},
  {icon:'🔊',title:'在线播放',desc:'点击即可播放到账语音'}
];
const digits=['零','一','二','三','四','五','六','七','八','九'];
const UNITS=['','十','百','千'];
const BIG=['','万','亿','万亿'];
// 将一个 4 位段（0-9999）转为中文，不含前导零
function seg4ToCN(seg){
  if(seg===0)return '';
  let s='';
  const d=[Math.floor(seg/1000),Math.floor(seg/100)%10,Math.floor(seg/10)%10,seg%10];
  for(let i=0;i<4;i++){
    if(d[i]>0)s+=digits[d[i]]+UNITS[3-i];
    else if(s&&!s.endsWith('零')&&(d[i+1]||d[i+2]||d[i+3]))s+='零';
  }
  return s.replace(/零+$/,'');
}
// 数字转中文
function numToChinese(num){
  if(!num||isNaN(num))return '';
  const n=parseFloat(num);
  if(n===0)return '零元';
  const intPart=Math.floor(n);
  const decPart=Math.round((n-intPart)*100);
  let result='';
  if(intPart>0){
    // 按 4 位一组分段转换，空段跳过，段间按需补"零"
    const segs=[];let x=intPart;
    while(x>0){segs.unshift(x%10000);x=Math.floor(x/10000);}
    const parts=[];
    for(let i=0;i<segs.length;i++){
      if(segs[i]===0)continue;
      parts.push({cn:seg4ToCN(segs[i]),bigIdx:segs.length-1-i,seg:segs[i]});
    }
    for(let i=0;i<parts.length;i++){
      if(i>0&&parts[i].seg<1000)result+='零';
      result+=parts[i].cn+BIG[parts[i].bigIdx];
    }
    result+='元';
  }
  if(decPart>0){
    const jiao=Math.floor(decPart/10);const fen=decPart%10;
    if(jiao>0)result+=digits[jiao]+'角';
    if(fen>0)result+=digits[fen]+'分';
  }else if(intPart>0){result+='整';}
  return result;
}
// 用Web Audio API播放叮咚音
function playChime(audioCtx,toneCount){
  const now=audioCtx.currentTime;
  const chimeDur=0.5;
  const gap=0.25;
  const freqs=[880,660];
  for(let t=0;t<toneCount;t++){
    const startTime=now+t*(chimeDur+gap);
    const freq=freqs[t%2];
    // 主音
    const osc=audioCtx.createOscillator();
    const gain=audioCtx.createGain();
    osc.type='sine';
    osc.frequency.value=freq;
    gain.gain.setValueAtTime(0.6,startTime);
    gain.gain.exponentialRampToValueAtTime(0.001,startTime+chimeDur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime+chimeDur);
    // 泛音
    const osc2=audioCtx.createOscillator();
    const gain2=audioCtx.createGain();
    osc2.type='sine';
    osc2.frequency.value=freq*2;
    gain2.gain.setValueAtTime(0.2,startTime);
    gain2.gain.exponentialRampToValueAtTime(0.001,startTime+chimeDur*0.6);
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.start(startTime);
    osc2.stop(startTime+chimeDur);
  }
  return now+toneCount*(chimeDur+gap);
}
Page({data:{features:FEATURES,amount:'',style:'wechat',playing:false},
onInput(e){this.setData({amount:e.detail.value});},
onStyle(e){this.setData({style:e.currentTarget.dataset.s});},
onPlay(){
  if(!this.data.amount){wx.showToast({title:'请输入金额',icon:'none'});return;}
  if(this.data.playing)return;
  this.setData({playing:true});
  try{
    const audioCtx=wx.createWebAudioContext();
    this._audioCtx=audioCtx;
    const n=parseFloat(this.data.amount)||0;
    let toneCount=1;
    if(n>=10000)toneCount=4;
    else if(n>=1000)toneCount=3;
    else if(n>=100)toneCount=2;
    const endTime=playChime(audioCtx,toneCount);
    const dur=Math.ceil((endTime-audioCtx.currentTime)*1000);
    this._playTimer=setTimeout(()=>{this._playTimer=null;try{audioCtx.close();}catch(e){}this.setData({playing:false});},dur+200);
    const cn=numToChinese(this.data.amount);
    const prefix=this.data.style==='wechat'?'微信收款':'支付宝到账';
    wx.showToast({title:prefix+cn,icon:'none',duration:Math.max(dur,3000)});
  }catch(err){
    if(this._audioCtx){try{this._audioCtx.close();}catch(e){}this._audioCtx=null;}
    console.error('WebAudio error',err);
    this.setData({playing:false});
    wx.showToast({title:'当前环境不支持音频合成',icon:'none'});
  }
},
onUnload(){
  if(this._playTimer){clearTimeout(this._playTimer);this._playTimer=null;}
  if(this._audioCtx){try{this._audioCtx.close();}catch(e){}this._audioCtx=null;}
}});
