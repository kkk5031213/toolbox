// pages/phonebook/phonebook.js
const DATA = [
  { name: '紧急求助', color: '#EF4444', items: [
    { icon: ' ', name: '报警电话', num: '110' }, { icon: ' ', name: '急救电话', num: '120' },
    { icon: ' ', name: '火警电话', num: '119' }, { icon: ' ', name: '交通事故', num: '122' },
    { icon: ' ', name: '海上求救', num: '12395' }, { icon: ' ', name: '森林火警', num: '12119' }
  ]},
  { name: '生活服务', color: '#71A5FF', items: [
    { icon: ' ', name: '供电服务', num: '95598' }, { icon: ' ', name: '供水服务', num: '96655' },
    { icon: ' ', name: '燃气服务', num: '96777' }, { icon: ' ', name: '天气预报', num: '12121' },
    { icon: ' ', name: '有线电视', num: '96877' }, { icon: ' ', name: '法律援助', num: '12348' }
  ]},
  { name: '银行客服', color: '#F5A623', items: [
    { icon: ' ', name: '工商银行', num: '95588' }, { icon: ' ', name: '建设银行', num: '95533' },
    { icon: ' ', name: '农业银行', num: '95599' }, { icon: ' ', name: '中国银行', num: '95566' },
    { icon: ' ', name: '招商银行', num: '95555' }, { icon: ' ', name: '交通银行', num: '95559' },
    { icon: ' ', name: '邮储银行', num: '95580' }, { icon: ' ', name: '浦发银行', num: '95528' }
  ]},
  { name: '运营商', color: '#34C77B', items: [
    { icon: ' ', name: '中国移动', num: '10086' }, { icon: ' ', name: '中国联通', num: '10010' },
    { icon: ' ', name: '中国电信', num: '10000' }, { icon: ' ', name: '中国广电', num: '10099' }
  ]},
  { name: '政务服务', color: '#9B7BFF', items: [
    { icon: ' ', name: '市民热线', num: '12345' }, { icon: ' ', name: '社保查询', num: '12333' },
    { icon: ' ', name: '公积金', num: '12329' }, { icon: ' ', name: '消费维权', num: '12315' },
    { icon: ' ', name: '税务服务', num: '12366' }, { icon: ' ', name: '环保举报', num: '12369' }
  ]},
  { name: '交通出行', color: '#F06292', items: [
    { icon: ' ', name: '铁路订票', num: '12306' }, { icon: ' ', name: '航空服务', num: '12580' },
    { icon: ' ', name: '滴滴出行', num: '400-000-0999' }, { icon: ' ', name: '高速公路', num: '12122' },
    { icon: ' ', name: '出租车叫车', num: '96106' }
  ]},
  { name: '快递物流', color: '#06B6D4', items: [
    { icon: ' ', name: '顺丰速运', num: '95338' }, { icon: ' ', name: '中通快递', num: '95311' },
    { icon: ' ', name: '圆通速递', num: '95554' }, { icon: ' ', name: '韵达快递', num: '95546' },
    { icon: ' ', name: '申通快递', num: '95543' }, { icon: ' ', name: '邮政快递', num: '11183' },
    { icon: ' ', name: '京东物流', num: '950616' }
  ]},
  { name: '电商购物', color: '#EC4899', items: [
    { icon: ' ', name: '淘宝', num: '9510211' }, { icon: ' ', name: '京东', num: '950618' },
    { icon: ' ', name: '拼多多', num: '021-53395288' }, { icon: ' ', name: '天猫', num: '400-860-8608' },
    { icon: ' ', name: '苏宁易购', num: '400-836-5315' }
  ]},
  { name: '餐饮外卖', color: '#8B5CF6', items: [
    { icon: ' ', name: '美团外卖', num: '10107888' }, { icon: ' ', name: '饿了么', num: '10105757' },
    { icon: ' ', name: '肯德基', num: '400-882-3823' }, { icon: ' ', name: '麦当劳', num: '400-851-7517' },
    { icon: ' ', name: '必胜客', num: '400-812-3123' }
  ]},
  { name: '医疗健康', color: '#14B8A6', items: [
    { icon: ' ', name: '卫生热线', num: '12320' }, { icon: ' ', name: '心理援助', num: '12355' },
    { icon: ' ', name: '疫情防控', num: '12345' }, { icon: ' ', name: '献血热线', num: '95120' }
  ]}
];

Page({
  data: {
    categories: DATA,
    activeCat: -1, // -1 表示"全部"，默认选中
    activeCatColor: '#71A5FF',
    keyword: '',
    filtered: []
  },

  onLoad() {
    this._filter();
  },

  onCatTap(e) {
    const idx = parseInt(e.currentTarget.dataset.idx);
    const color = idx >= 0 ? DATA[idx].color : '#71A5FF';
    this.setData({
      activeCat: idx,
      activeCatColor: color,
      keyword: ''
    });
    this._filter();
  },

  onSearch(e) {
    const keyword = e.detail.value;
    this.setData({ keyword });
    this._filter();
  },

  onCall(e) {
    const num = e.currentTarget.dataset.num;
    wx.showModal({
      title: '拨号确认',
      content: '是否拨打 ' + num + '？',
      success: (r) => {
        if (r.confirm) {
          wx.makePhoneCall({ phoneNumber: num, fail: () => {} });
        }
      }
    });
  },

  _filter() {
    const { activeCat, keyword } = this.data;
    let items = [];

    if (keyword) {
      // 搜索模式：从所有分类中搜索
      DATA.forEach(cat => {
        cat.items.forEach(i => {
          if (i.name.includes(keyword) || i.num.includes(keyword)) {
            items.push(i);
          }
        });
      });
    } else if (activeCat >= 0) {
      // 单个分类
      items = DATA[activeCat].items;
    }
    // activeCat === -1 时，items 为空（全部模式由模板处理）

    this.setData({ filtered: items });
  }
});
