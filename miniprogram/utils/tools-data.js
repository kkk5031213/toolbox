/**
 * 万能工具箱 - 工具数据源（单一来源）
 * 所有页面的工具列表数据统一从这里导出，避免多处硬编码不一致
 */

// 工具分类数据 - 使用通用 Emoji 图标
const CATEGORIES = [
  {
    name: '生活常用',
    tools: [
      { name: '计算器', icon: '\u{1F5A9}', url: '/pages/calculator/calculator' },
      { name: 'SOS手电筒', icon: '\u{1F4A1}', url: '/pages/flashlight/flashlight' },
      { name: '号码大全', icon: '\u{260E}', url: '/pages/phonebook/phonebook' },
      { name: '日期计算', icon: '\u{1F4C5}', url: '/pages/datecalc/datecalc' },
      { name: '节日倒计时', icon: '\u{1F38A}', url: '/pages/countdown/countdown' },
      { name: '安全期计算', icon: '\u{2764}\u{FE0F}', url: '/pages/safeperiod/safeperiod' },
      { name: '番茄专注', icon: '\u{1F345}', url: '/pages/pomodoro/pomodoro' },
      { name: '二维码解析', icon: '\u{1F4F1}', url: '/pages/qrscan/qrscan' },
      { name: '保质期计算', icon: '\u{1F9C0}', url: '/pages/shelflife/shelflife' },
      { name: '身材评估', icon: '\u{1F4AA}', url: '/pages/bmi/bmi' },
      { name: '房贷计算器', icon: '\u{1F3E0}', url: '/pages/mortgage/mortgage' },
      { name: '车牌归属地', icon: '\u{1F697}', url: '/pages/platenumber/platenumber' }
    ]
  },
  {
    name: '图片处理',
    tools: [
      { name: '图片裁剪', icon: '\u{2702}', url: '/pages/imagecrop/imagecrop' },
      { name: '图片压缩', icon: '\u{1F4C1}', url: '/pages/imagecompress/imagecompress' },
      { name: '九宫格切图', icon: '\u{2B1C}', url: '/pages/gridcut/gridcut' },
      { name: '图片拼接', icon: '\u{1F5BC}', url: '/pages/imagestitch/imagestitch' },
      { name: '图片加水印', icon: '\u{1F58C}', url: '/pages/watermark/watermark' },
      { name: '图片格式转换', icon: '\u{1F504}', url: '/pages/imageconvert/imageconvert' },
      { name: '头像加装饰', icon: '\u{1F3A8}', url: '/pages/avatardecor/avatardecor' },
      { name: '二维码生成', icon: '\u{1F4E1}', url: '/pages/qrgen/qrgen' },
      { name: '图片取色器', icon: '\u{1F308}', url: '/pages/colorpicker/colorpicker' }
    ]
  },
  {
    name: '文本工具',
    tools: [
      { name: '金额转大写', icon: '\u{1F4B0}', url: '/pages/amount/amount' },
      { name: '字数统计', icon: '\u{1F4DD}', url: '/pages/textcount/textcount' },
      { name: '文本替换', icon: '\u{1F503}', url: '/pages/textreplace/textreplace' },
      { name: '身份证解析', icon: '\u{1F4C4}', url: '/pages/idcard/idcard' }
    ]
  },
  {
    name: '趣味娱乐',
    tools: [
      { name: '比赛记分牌', icon: '\u{1F3C6}', url: '/pages/scoreboard/scoreboard' },
      { name: '星座百科', icon: '\u2B50', url: '/pages/constellation/constellation' },
      { name: '随机选号', icon: '\u{1F3B2}', url: '/pages/randomnum/randomnum' },
      { name: '脑筋急转弯', icon: '\u{1F914}', url: '/pages/riddle/riddle' },
      { name: '翅膀昵称', icon: '\u{1F98A}', url: '/pages/fancyname/fancyname' },
      { name: '到账语音', icon: '\u{1F4B3}', url: '/pages/arrivalsound/arrivalsound' },
      { name: 'LED弹幕', icon: '\u{1F4AC}', url: '/pages/led/led' },
      { name: '手机清灰', icon: '\u{1F4F2}', url: '/pages/cleandust/cleandust' },
      { name: '噪音检测', icon: '\u{1F50A}', url: '/pages/noise/noise' },
      { name: '三字经', icon: '\u{1F4D6}', url: '/pages/sanzijing/sanzijing' }
    ]
  },
  {
    name: '开发者工具',
    tools: [
      { name: 'JSON格式化', icon: '{}', url: '/pages/jsonformat/jsonformat' },
      { name: '时间戳转换', icon: '\u231B', url: '/pages/timestamp/timestamp' },
      { name: '进制转换', icon: '\u{1F4BB}', url: '/pages/radixconvert/radixconvert' },
      { name: '字节单位转换', icon: '\u{1F4BE}', url: '/pages/byteconvert/byteconvert' },
      { name: '调色板', icon: '\u{1F3A8}', url: '/pages/palette/palette' },
      { name: '随机密码', icon: '\u{1F512}', url: '/pages/passwordgen/passwordgen' }
    ]
  }
];

// 从分类数据自动生成扁平工具列表（带 category 字段）
const ALL_TOOLS = [];
CATEGORIES.forEach(cat => {
  cat.tools.forEach(tool => {
    ALL_TOOLS.push({ ...tool, category: cat.name });
  });
});

module.exports = {
  CATEGORIES,
  ALL_TOOLS
};
