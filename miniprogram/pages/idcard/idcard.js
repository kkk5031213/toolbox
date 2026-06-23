// pages/idcard/idcard.js
const REGIONS={'11':'北京','12':'天津','13':'河北','14':'山西','15':'内蒙古','21':'辽宁','22':'吉林','23':'黑龙江','31':'上海','32':'江苏','33':'浙江','34':'安徽','35':'福建','36':'江西','37':'山东','41':'河南','42':'湖北','43':'湖南','44':'广东','45':'广西','46':'海南','50':'重庆','51':'四川','52':'贵州','53':'云南','54':'西藏','61':'陕西','62':'甘肃','63':'青海','64':'宁夏','65':'新疆'};
const ZODIACS=['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'];
const CONSTELLATIONS=[['摩羯座',101],['水瓶座',120],['双鱼座',219],['白羊座',321],['金牛座',420],['双子座',521],['巨蟹座',622],['狮子座',723],['处女座',823],['天秤座',923],['天蝎座',1024],['射手座',1123],['摩羯座',1222]];
const FEATURES=[
  {icon:'🪪',title:'证件解析',desc:'输入身份证号自动解析信息'},
  {icon:'📍',title:'归属地',desc:'自动识别身份证归属地'},
  {icon:'🎂',title:'生日信息',desc:'提取出生日期、年龄、星座'},
  {icon:'👤',title:'性别识别',desc:'自动判断性别和生肖'}
];
Page({data:{features:FEATURES,idcard:'',result:null},
onInput(e){this.setData({idcard:e.detail.value});},
onParse(){
  const id=this.data.idcard.trim();
  if(id.length!==18&&id.length!==15){wx.showToast({title:'请输入15位或18位身份证号',icon:'none'});return;}
  const id18=id.length===15?this._to18(id):id;
  const region=REGIONS[id18.substring(0,2)]||'未知';
  const year=id18.substring(6,10);const month=id18.substring(10,12);const day=id18.substring(12,14);
  const gender=parseInt(id18.substring(16,17))%2===1?'男':'女';
  const age=new Date().getFullYear()-parseInt(year);
  const zodiac=ZODIACS[(parseInt(year)-4)%12];
  const monthDay=parseInt(month)*100+parseInt(day);
  let constellation='摩羯座';
  for(let i=CONSTELLATIONS.length-1;i>=0;i--){if(monthDay>=CONSTELLATIONS[i][1]){constellation=CONSTELLATIONS[i][0];break;}}
  this.setData({result:{birthday:year+'年'+month+'月'+day+'日',gender,age,region,zodiac,constellation}});
},
_to18(id15){
  const weights=[7,9,10,5,8,4,2,1,6,3,7,9,10,5,8,4,2];const checks='10X98765432';
  const base=id15.substring(0,6)+'19'+id15.substring(6);let sum=0;
  for(let i=0;i<17;i++)sum+=parseInt(base[i])*weights[i];
  return base+checks[sum%11];
}});
