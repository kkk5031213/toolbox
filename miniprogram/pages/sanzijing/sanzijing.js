// pages/sanzijing/sanzijing.js
const CHAPTERS=[
  {title:'第一章',text:'人之初，性本善。\n性相近，习相远。\n苟不教，性乃迁。\n教之道，贵以专。',note:'人刚出生的时候，本性都是善良的。人的本性原本是相近的，因为后天的学习环境不同，才有了大的差别。如果从小不好好教育，善良的本性就会变坏。教育的方法，最重要的是专心致志、持之以恒。'},
  {title:'第二章',text:'昔孟母，择邻处。\n子不学，断机杼。\n窦燕山，有义方。\n教五子，名俱扬。',note:'战国时孟子的母亲为了孟子有好的学习环境，三次搬家。孟子不好好学习，孟母就割断织布机上的布来教育他。五代时窦燕山教子有方，五个儿子都考中进士，名扬天下。'},
  {title:'第三章',text:'养不教，父之过。\n教不严，师之惰。\n子不学，非所宜。\n幼不学，老何为。',note:'生养子女却不教育，是父亲的过错。教育学生不严格要求，是老师的懒惰。小孩子不好好学习，是不应该的。小时候不学习，老了又能有什么作为呢？'}
];
const FEATURES=[
  {icon:'📖',title:'经典原文',desc:'三字经原文分段展示'},
  {icon:'📝',title:'白话译文',desc:'通俗易懂的白话解释'},
  {icon:'📚',title:'章节切换',desc:'分章节快速浏览'},
  {icon:'🎓',title:'国学启蒙',desc:'传统国学启蒙经典读物'}
];
Page({data:{chapters:CHAPTERS,activeChapter:0,current:CHAPTERS[0],features:FEATURES},
onChapter(e){const idx=e.currentTarget.dataset.idx;this.setData({activeChapter:idx,current:CHAPTERS[idx]});}});
