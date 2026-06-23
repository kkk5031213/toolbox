// pages/scoreboard/scoreboard.js
const FEATURES=[
  {icon:'🏆',title:'双队计分',desc:'主客队独立计分，一目了然'},
  {icon:'➕',title:'快捷加减',desc:'点击按钮快速加减分数'},
  {icon:'🔄',title:'一键重置',desc:'比赛结束后快速清零'},
  {icon:'📝',title:'队名自定义',desc:'支持修改队伍名称'}
];
Page({data:{teamA:'主队',teamB:'客队',scoreA:0,scoreB:0,features:FEATURES},
onAdd(e){const{team,n}=e.currentTarget.dataset;const key='score'+team;const v=this.data[key]+parseInt(n);this.setData({[key]:Math.max(0,v)});},
onReset(){this.setData({scoreA:0,scoreB:0});}});
