// pages/constellation/constellation.js
const STARS=[
  {name:'白羊座',icon:'♈',date:'3.21-4.19',element:'火',desc:'白羊座是黄道十二宫的第一个星座，代表着新的开始。白羊座的人热情冲动、勇敢直率，天生的领导者，喜欢挑战，不畏困难，行动力极强，但有时也容易急躁和缺乏耐心。'},
  {name:'金牛座',icon:'♉',date:'4.20-5.20',element:'土',desc:'金牛座稳重踏实，重视物质享受与安全感。他们忠诚可靠，做事有条不紊，极具耐心和毅力。对美好事物有天然的鉴赏力，但有时也会显得固执和不愿改变。'},
  {name:'双子座',icon:'♊',date:'5.21-6.21',element:'风',desc:'双子座机智灵活、善于沟通，好奇心旺盛。他们思维敏捷，兴趣广泛，适应力极强。善于表达和交流，但有时也会显得善变，难以长时间专注于一件事。'},
  {name:'巨蟹座',icon:'♋',date:'6.22-7.22',element:'水',desc:'巨蟹座温柔体贴、重视家庭，感情细腻丰富。他们有很强的保护欲，对亲人和朋友极为忠诚。直觉敏锐，善解人意，但有时也容易过于敏感和情绪化。'},
  {name:'狮子座',icon:'♌',date:'7.23-8.22',element:'火',desc:'狮子座自信大方、慷慨热情，有王者风范。他们天生具有领袖气质，喜欢成为焦点。为人仗义，乐于助人，创造力丰富，但有时也会显得自大和过于强势。'},
  {name:'处女座',icon:'♍',date:'8.23-9.22',element:'土',desc:'处女座追求完美、细心谨慎，分析能力极强。他们做事认真负责，注重细节和效率。思维清晰，善于解决问题，但有时也会过于挑剔和苛求自己。'},
  {name:'天秤座',icon:'♎',date:'9.23-10.23',element:'风',desc:'天秤座优雅和谐、追求公平，社交能力出众。他们审美极佳，善于平衡各方关系，待人温和有礼。重视合作与伙伴关系，但有时也会犹豫不决和过于在意他人看法。'},
  {name:'天蝎座',icon:'♏',date:'10.24-11.22',element:'水',desc:'天蝎座深沉神秘、意志坚定，洞察力极强。他们外冷内热，对感情专一而深沉。有很强的直觉和洞察力，一旦下定决心便不会轻易放弃，但有时也会显得多疑和控制欲强。'},
  {name:'射手座',icon:'♐',date:'11.23-12.21',element:'火',desc:'射手座自由乐观、热爱冒险，是天生的哲学家。他们心胸宽广，喜欢探索未知，对人生充满热情。幽默风趣，朋友众多，但有时也会过于直率和缺乏责任感。'},
  {name:'摩羯座',icon:'♑',date:'12.22-1.19',element:'土',desc:'摩羯座务实坚韧、目标明确，是大器晚成的典型。他们自律性强，做事脚踏实地，有着超乎常人的毅力和忍耐力。重视事业和成就，但有时也会显得过于严肃和压抑情感。'},
  {name:'水瓶座',icon:'♒',date:'1.20-2.18',element:'风',desc:'水瓶座独立创新、思想前卫，是典型的人道主义者。他们追求独特与自由，思维跳跃，常有出人意料的想法。重视友谊和群体利益，但有时也会显得冷漠和难以捉摸。'},
  {name:'双鱼座',icon:'♓',date:'2.19-3.20',element:'水',desc:'双鱼座浪漫多情、富有想象力，艺术天赋极高。他们温柔善良，共情能力强，总能理解他人的感受。内心世界丰富多彩，但有时也会过于理想化和缺乏主见。'}
];
const FEATURES=[
  {icon:'🔮',title:'星座查询',desc:'12星座性格、运势一键查看'},
  {icon:'⭐',title:'每日运势',desc:'综合、爱情、事业、财运运势'},
  {icon:'🎨',title:'幸运颜色',desc:'每日推荐幸运色和幸运数字'},
  {icon:'📅',title:'星座日期',desc:'快速查看各星座日期范围'}
];
const FORTUNES=['⭐⭐⭐','⭐⭐⭐⭐','⭐⭐⭐⭐⭐'];
const COLORS=['红色','蓝色','绿色','紫色','金色','粉色'];
Page({
  data:{list:STARS,activeIdx:-1,current:null,features:FEATURES,cardW:0},
  onLoad(){
    const sys=wx.getWindowInfo();
    const rpx=sys.windowWidth/750;
    // 页面padding48 + 卡片body padding56 = 104rpx; 4个卡片间距10rpx×4=40rpx
    const cardW=(sys.windowWidth-104*rpx-40*rpx)/4;
    this.setData({cardW});
  },
  onSelect(e){const idx=e.currentTarget.dataset.idx;this.setData({activeIdx:idx});this._setFortune(idx);},
  _setFortune(idx){
    const s=STARS[idx];
    const f=FORTUNES[Math.floor(Math.random()*3)];
    const c=COLORS[Math.floor(Math.random()*6)];
    this.setData({current:{...s,fortune:f,love:f,career:f,wealth:f,luckyNum:Math.floor(Math.random()*9)+1,luckyColor:c}});
  }
});
