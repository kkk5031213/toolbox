// pages/passwordgen/passwordgen.js
const FEATURES=[
  {icon:'🔐',title:'安全密码',desc:'随机生成高强度安全密码'},
  {icon:'⚙️',title:'自定义',desc:'长度、大小写、数字、符号自由配置'},
  {icon:'📊',title:'强度指示',desc:'实时显示密码安全等级'},
  {icon:'📋',title:'一键复制',desc:'生成后快速复制到剪贴板'}
];
Page({
  data:{password:'',length:15,useUpper:true,useLower:true,useNumber:true,useSpecial:true,strength:3,strengthText:'强',features:FEATURES},
  onLoad(){this._generate();},
  onLengthChange(e){this.setData({length:e.detail.value});this._generate();},
  onToggle(e){const key=e.currentTarget.dataset.key;this.setData({[key]:!this.data[key]});this._generate();},
  onGenerate(){this._generate();},
  onCopy(){wx.setClipboardData({data:this.data.password,success:()=>wx.showToast({title:'已复制'})});},
  _generate(){
    const{length,useUpper,useLower,useNumber,useSpecial}=this.data;
    let chars='';let count=0;
    if(useUpper){chars+='ABCDEFGHIJKLMNOPQRSTUVWXYZ';count++;}
    if(useLower){chars+='abcdefghijklmnopqrstuvwxyz';count++;}
    if(useNumber){chars+='0123456789';count++;}
    if(useSpecial){chars+='!@#$%^&*()_+-=[]{}|;:,.<>?';count++;}
    if(!chars){this.setData({password:'请至少选择一种字符类型',strength:0,strengthText:'无'});return;}
    let pwd='';for(let i=0;i<length;i++)pwd+=chars.charAt(Math.floor(Math.random()*chars.length));
    let strength=0,strengthText='弱';
    if(length>=12&&count>=3){strength=3;strengthText='强';}
    else if(length>=8&&count>=2){strength=2;strengthText='中';}
    else{strength=1;strengthText='弱';}
    this.setData({password:pwd,strength,strengthText});
  }
});
