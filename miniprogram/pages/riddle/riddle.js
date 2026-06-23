// pages/riddle/riddle.js
const RIDDLES=[
  {question:'什么东西越洗越脏？',answer:'水'},
  {question:'什么路最窄？',answer:'冤家路窄'},
  {question:'什么门永远关不上？',answer:'球门'},
  {question:'什么书在书店买不到？',answer:'遗书'},
  {question:'什么水永远用不完？',answer:'泪水'},
  {question:'什么蛋不能吃？',answer:'笨蛋'},
  {question:'什么船最安全？',answer:'停在海滩上的船'},
  {question:'什么帽不能戴？',answer:'螺帽'},
  {question:'什么布剪不断？',answer:'瀑布'},
  {question:'什么牛不会耕田？',answer:'蜗牛'},
  {question:'偷什么东西不犯法？',answer:'偷笑'},
  {question:'什么瓜不能吃？',answer:'傻瓜'},
  {question:'什么车没有轮子？',answer:'风车'},
  {question:'什么花不能闻？',answer:'火花'},
  {question:'什么人一年只工作一天？',answer:'圣诞老人'},
  {question:'什么桥下面没有水？',answer:'立交桥'},
  {question:'什么鱼不能吃？',answer:'木鱼'},
  {question:'什么床不能睡？',answer:'牙床'},
  {question:'什么齿不能咬？',answer:'齿轮'},
  {question:'什么果不能吃？',answer:'恶果'}
];
const FEATURES=[
  {icon:'🧠',title:'趣味题目',desc:'精选脑筋急转弯题目'},
  {icon:'👀',title:'答案隐藏',desc:'点击显示答案，先自己思考'},
  {icon:'⬅️➡️',title:'翻页浏览',desc:'上一题下一题自由切换'},
  {icon:'🎯',title:'思维训练',desc:'锻炼发散思维和创造力'}
];
Page({data:{idx:0,total:RIDDLES.length,current:RIDDLES[0],showAnswer:false,features:FEATURES},
onToggleAnswer(){this.setData({showAnswer:!this.data.showAnswer});},
onPrev(){if(this.data.idx>0){const i=this.data.idx-1;this.setData({idx:i,current:RIDDLES[i],showAnswer:false});}},
onNext(){const i=(this.data.idx+1)%RIDDLES.length;this.setData({idx:i,current:RIDDLES[i],showAnswer:false});}});
