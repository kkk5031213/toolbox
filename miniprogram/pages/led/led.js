// pages/led/led.js
const FEATURES=[
  {icon:'📢',title:'弹幕显示',desc:'大字滚动显示自定义文本'},
  {icon:'🎨',title:'颜色可选',desc:'文字颜色和背景色自由搭配'},
  {icon:'📏',title:'字号调节',desc:'小/中/大/超大四档字号'},
  {icon:'⚡',title:'速度控制',desc:'滚动速度三档可调'},
  {icon:'🔤',title:'多种字体',desc:'标准/粗体/霓虹/复古/发光等字体风格'},
  {icon:'📱',title:'全屏模式',desc:'全屏弹幕显示更震撼'}
];
const FONTS=[
  {key:'standard',label:'标准',weight:700,shadow:'none',spacing:'0',style:'normal'},
  {key:'bold',label:'粗体',weight:900,shadow:'none',spacing:'2rpx',style:'normal'},
  {key:'neon',label:'霓虹',weight:700,shadow:'0 0 20rpx currentColor, 0 0 40rpx currentColor',spacing:'4rpx',style:'normal'},
  {key:'retro',label:'复古',weight:700,shadow:'4rpx 4rpx 0 rgba(0,0,0,0.3)',spacing:'2rpx',style:'italic'},
  {key:'glow',label:'发光',weight:700,shadow:'0 0 10rpx currentColor, 0 0 30rpx currentColor, 0 0 50rpx currentColor',spacing:'6rpx',style:'normal'},
  {key:'shadow',label:'阴影',weight:800,shadow:'6rpx 6rpx 0 rgba(0,0,0,0.5)',spacing:'0',style:'normal'}
];
Page({data:{text:'Hello!',textColor:'#FF3B30',bgColor:'#000000',fontSize:120,fontSizeClass:'m',speed:4,speedClass:'normal',fontClass:'standard',fontStyle:FONTS[0],fullscreen:false,fonts:FONTS,features:FEATURES,bgColors:['#000000','#1A2233','#0A1628','#2D1B00','#1B002D','#002D1B'],bgIdx:0,screenH:0,screenW:0},
onTextInput(e){this.setData({text:e.detail.value});},
onFont(e){const f=e.currentTarget.dataset.f;const sizes={s:80,m:120,l:160,xl:200};this.setData({fontSize:sizes[f],fontSizeClass:f});},
onSpeed(e){const s=e.currentTarget.dataset.s;const speeds={slow:8,normal:4,fast:2};this.setData({speed:speeds[s],speedClass:s});},
onTextColor(e){this.setData({textColor:e.currentTarget.dataset.c});},
onBgColor(e){this.setData({bgColor:e.currentTarget.dataset.c});},
onFontStyle(e){const key=e.currentTarget.dataset.f;const f=FONTS.find(x=>x.key===key);this.setData({fontClass:key,fontStyle:f});},
onFullscreen(){
  const sys=wx.getWindowInfo();
  wx.setNavigationBarColor({frontColor:'#ffffff',backgroundColor:this.data.bgColor||'#000000',animation:{duration:200,timingFunc:'easeIn'}});
  this.setData({fullscreen:true,screenH:sys.windowHeight,screenW:sys.windowWidth});
},
onExitFullscreen(){wx.setNavigationBarColor({frontColor:'#000000',backgroundColor:'#ffffff',animation:{duration:200,timingFunc:'easeIn'}});this.setData({fullscreen:false});}});
