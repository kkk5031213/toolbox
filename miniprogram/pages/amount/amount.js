// pages/amount/amount.js
const DIGITS=['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'];
const UNITS=['','拾','佰','仟'];
const BIG_UNITS=['','万','亿','万亿'];
const DIGIT_MAP = [
  { digit: '0', upper: '零' }, { digit: '1', upper: '壹' },
  { digit: '2', upper: '贰' }, { digit: '3', upper: '叁' },
  { digit: '4', upper: '肆' }, { digit: '5', upper: '伍' },
  { digit: '6', upper: '陆' }, { digit: '7', upper: '柒' },
  { digit: '8', upper: '捌' }, { digit: '9', upper: '玖' }
];
// 功能介绍
const FEATURES = [
  { icon: '💰', title: '金额转换', desc: '数字金额自动转换为中文大写' },
  { icon: '📋', title: '一键复制', desc: '点击即可复制大写金额到剪贴板' },
  { icon: '📖', title: '对照表', desc: '内置大写数字对照，方便查阅' },
  { icon: '✅', title: '规范写法', desc: '自动生成人民币规范书写格式' }
];
Page({
  data:{amount:'',result:'',formalText:'',digitMap: DIGIT_MAP, features: FEATURES},
  onInput(e){this.setData({amount:e.detail.value});this._convert();},
  onTag(e){this.setData({amount:e.currentTarget.dataset.v});this._convert();},
  onCopy(){wx.setClipboardData({data:this.data.result,success:()=>wx.showToast({title:'已复制'})});},
  onCopyFormal(){wx.setClipboardData({data:this.data.formalText,success:()=>wx.showToast({title:'已复制'})});},
  _convert(){
    const n=parseFloat(this.data.amount);if(isNaN(n)||n<0){this.setData({result:'',formalText:''});return;}
    if(n===0){this.setData({result:'零圆整',formalText:'人民币零圆整'});return;}
    const intPart=Math.floor(n);const decPart=Math.round((n-intPart)*100);
    let result='';
    if(intPart>0){
      // 按 4 位一组分段转换，空段跳过，段间按需补"零"
      const segs=[];let x=intPart;
      while(x>0){segs.unshift(x%10000);x=Math.floor(x/10000);}
      const parts=[];
      for(let i=0;i<segs.length;i++){
        if(segs[i]===0)continue;
        parts.push({cn:this._seg4ToCN(segs[i]),bigIdx:segs.length-1-i,seg:segs[i]});
      }
      for(let i=0;i<parts.length;i++){
        if(i>0&&parts[i].seg<1000)result+='零';
        result+=parts[i].cn+BIG_UNITS[parts[i].bigIdx];
      }
    }else{result='零';}
    result+='圆';
    if(decPart===0){result+='整';}
    else{const jiao=Math.floor(decPart/10);const fen=decPart%10;
      if(jiao>0)result+=DIGITS[jiao]+'角';if(fen>0)result+=DIGITS[fen]+'分';}
    this.setData({result,formalText:'人民币'+result});
  },
  // 将一个 4 位段（0-9999）转为中文，不含前导零
  _seg4ToCN(seg){
    if(seg===0)return '';
    let s='';
    const d=[Math.floor(seg/1000),Math.floor(seg/100)%10,Math.floor(seg/10)%10,seg%10];
    for(let i=0;i<4;i++){
      if(d[i]>0)s+=DIGITS[d[i]]+UNITS[3-i];
      else if(s&&!s.endsWith('零')&&(d[i+1]||d[i+2]||d[i+3]))s+='零';
    }
    return s.replace(/零+$/,'');
  }
});
