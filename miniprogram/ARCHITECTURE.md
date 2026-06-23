# 万能工具箱 - 小程序架构设计方案

## 一、现状分析

### 当前问题
| 问题 | 影响 |
|------|------|
| 无公共工具层 | 各页面重复逻辑，维护成本高 |
| 无自定义组件 | 页面结构重复，包体积膨胀 |
| 无分包机制 | 41个页面全在主包，启动慢 |
| 无分享/收藏功能 | 缺少用户增长抓手 |
| 无广告位设计 | 变现能力缺失 |
| TabBar只有2个标签 | 原型设计中的"收藏"和"我的"未实现 |
| 无埋点/统计 | 无法追踪用户行为 |

---

## 二、目标架构

```
miniprogram/
├── app.js                        # 应用入口
├── app.json                      # 全局配置
├── app.wxss                      # 全局样式
├── sitemap.json                  # 搜索收录
├── project.config.json           # 项目配置
│
├── components/                   # 公共组件（跨页面复用）
│   ├── tool-cell/                # 工具网格单元
│   │   ├── tool-cell.js
│   │   ├── tool-cell.json
│   │   ├── tool-cell.wxml
│   │   └── tool-cell.wxss
│   ├── search-bar/               # 搜索栏
│   ├── result-card/              # 结果展示卡片
│   ├── ad-banner/                # 广告位组件
│   └── empty-state/              # 空状态占位
│
├── utils/                        # 公共工具层
│   ├── common.js                 # 通用工具函数
│   ├── storage.js                # 本地存储封装
│   ├── share.js                  # 分享逻辑
│   └── analytics.js              # 埋点统计
│
├── data/                         # 静态数据
│   ├── constellation.js          # 星座数据
│   ├── phonebook.js              # 号码数据
│   └── riddle.js                 # 脑筋急转弯数据
│
├── images/                       # 图标资源
│   ├── tab-*.png                 # TabBar图标
│   └── logo.png
│
├── pages/                        # 主包页面（首页 + 高频工具）
│   ├── index/                    # 首页（工具列表）
│   ├── favorites/                # 收藏页
│   ├── mine/                     # 我的
│   ├── about/                    # 关于
│   ├── calculator/               # 计算器
│   ├── flashlight/               # 手电筒
│   ├── datecalc/                 # 日期计算
│   └── qrgen/                    # 二维码生成
│
└── subpackages/                  # 分包（按使用频率分层）
    ├── life/                     # 生活工具分包
    │   ├── mortgage/
    │   ├── bmi/
    │   ├── pomodoro/
    │   ├── countdown/
    │   ├── safeperiod/
    │   ├── shelflife/
    │   ├── platenumber/
    │   └── phonebook/
    │
    ├── image/                    # 图片处理分包
    │   ├── imagecrop/
    │   ├── imagecompress/
    │   ├── gridcut/
    │   ├── imagestitch/
    │   ├── watermark/
    │   ├── imageconvert/
    │   ├── avatardecor/
    │   └── colorpicker/
    │
    ├── text/                     # 文本工具分包
    │   ├── amount/
    │   ├── textcount/
    │   ├── textreplace/
    │   └── idcard/
    │
    ├── fun/                      # 趣味娱乐分包
    │   ├── led/
    │   ├── constellation/
    │   ├── randomnum/
    │   ├── scoreboard/
    │   ├── fancyname/
    │   ├── arrivalsound/
    │   ├── cleandust/
    │   ├── noise/
    │   ├── riddle/
    │   └── sanzijing/
    │
    └── dev/                      # 开发者工具分包
        ├── jsonformat/
        ├── timestamp/
        ├── radixconvert/
        ├── byteconvert/
        ├── palette/
        └── passwordgen/
```

---

## 三、核心设计

### 3.1 分包策略

**原则**：主包 < 1.5MB，单个分包 < 2MB，总包 < 20MB

```jsonc
// app.json 分包配置
{
  "pages": [
    "pages/index/index",
    "pages/favorites/favorites",
    "pages/mine/mine",
    "pages/about/about",
    "pages/calculator/calculator",
    "pages/flashlight/flashlight",
    "pages/datecalc/datecalc",
    "pages/qrgen/qrgen"
  ],
  "subpackages": [
    {
      "root": "subpackages/life",
      "pages": [
        "mortgage/mortgage",
        "bmi/bmi",
        "pomodoro/pomodoro",
        "countdown/countdown",
        "safeperiod/safeperiod",
        "shelflife/shelflife",
        "platenumber/platenumber",
        "phonebook/phonebook"
      ]
    },
    {
      "root": "subpackages/image",
      "pages": [
        "imagecrop/imagecrop",
        "imagecompress/imagecompress",
        "gridcut/gridcut",
        "imagestitch/imagestitch",
        "watermark/watermark",
        "imageconvert/imageconvert",
        "avatardecor/avatardecor",
        "colorpicker/colorpicker"
      ]
    },
    {
      "root": "subpackages/text",
      "pages": [
        "amount/amount",
        "textcount/textcount",
        "textreplace/textreplace",
        "idcard/idcard"
      ]
    },
    {
      "root": "subpackages/fun",
      "pages": [
        "led/led",
        "constellation/constellation",
        "randomnum/randomnum",
        "scoreboard/scoreboard",
        "fancyname/fancyname",
        "arrivalsound/arrivalsound",
        "cleandust/cleandust",
        "noise/noise",
        "riddle/riddle",
        "sanzijing/sanzijing"
      ]
    },
    {
      "root": "subpackages/dev",
      "pages": [
        "jsonformat/jsonformat",
        "timestamp/timestamp",
        "radixconvert/radixconvert",
        "byteconvert/byteconvert",
        "palette/palette",
        "passwordgen/passwordgen"
      ]
    }
  ],
  "preloadRule": {
    "pages/index/index": {
      "network": "all",
      "packages": ["subpackages/life", "subpackages/image"]
    }
  }
}
```

**分包理由**：
- 主包只放首页 + 4个高频工具（计算器、手电筒、日期、二维码），控制在 1.2MB 以内
- `preloadRule` 让用户浏览首页时就预加载最常用的两个分包
- 分包间完全独立，按需加载

### 3.2 公共组件设计

#### tool-cell（工具网格单元）
```html
<!-- components/tool-cell/tool-cell.wxml -->
<view class="tool-cell" bindtap="onTap" data-url="{{url}}">
  <view class="tool-cell__icon" style="background-color: {{bgColor}};">
    <text>{{icon}}</text>
  </view>
  <text class="tool-cell__name">{{name}}</text>
</view>
```

```javascript
// components/tool-cell/tool-cell.js
Component({
  properties: {
    name: { type: String, value: '' },
    icon: { type: String, value: '' },
    url: { type: String, value: '' },
    bgColor: { type: String, value: '#e8f4fd' }
  },
  methods: {
    onTap() {
      const { url } = this.data;
      if (url) {
        // 主包页面用 navigateTo，分包页面也用 navigateTo（微信自动处理）
        wx.navigateTo({ url });
      } else {
        wx.showToast({ title: '即将上线', icon: 'none' });
      }
    }
  }
});
```

#### search-bar（搜索栏）
```html
<!-- components/search-bar/search-bar.wxml -->
<view class="search-bar">
  <view class="search-bar__inner">
    <text class="search-bar__icon"> </text>
    <input class="search-bar__input"
           placeholder="搜索工具"
           placeholder-style="color: rgba(255,255,255,0.6)"
           bindinput="onInput"
           value="{{value}}" />
    <text class="search-bar__clear"
          wx:if="{{value}}"
          bindtap="onClear">✕</text>
  </view>
</view>
```

#### result-card（结果展示卡片）
用于计算器、金额转大写等工具的结果展示区域，统一视觉风格。

#### ad-banner（广告位组件）
封装 Banner 广告，统一管理广告加载、展示、错误处理。

### 3.3 公共工具层

```javascript
// utils/common.js

/**
 * 防抖
 */
const debounce = (fn, delay = 300) => {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

/**
 * 节流
 */
const throttle = (fn, interval = 300) => {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    }
  };
};

/**
 * 复制到剪贴板
 */
const copyText = (text) => {
  wx.setClipboardData({
    data: text,
    success: () => wx.showToast({ title: '已复制', icon: 'success' })
  });
};

/**
 * 生成分享图片路径（用于转发卡片）
 */
const getShareImage = (toolName) => {
  // 返回对应工具的分享图，暂用 logo
  return '/images/logo.png';
};

module.exports = { debounce, throttle, copyText, getShareImage };
```

```javascript
// utils/storage.js

const KEYS = {
  FAVORITES: 'user_favorites',
  HISTORY: 'user_history',
  SETTINGS: 'user_settings'
};

/**
 * 获取收藏列表
 */
const getFavorites = () => {
  return wx.getStorageSync(KEYS.FAVORITES) || [];
};

/**
 * 添加收藏
 */
const addFavorite = (tool) => {
  const list = getFavorites();
  if (!list.find(t => t.name === tool.name)) {
    list.unshift(tool);
    wx.setStorageSync(KEYS.FAVORITES, list);
  }
  return list;
};

/**
 * 移除收藏
 */
const removeFavorite = (toolName) => {
  const list = getFavorites().filter(t => t.name !== toolName);
  wx.setStorageSync(KEYS.FAVORITES, list);
  return list;
};

/**
 * 是否已收藏
 */
const isFavorite = (toolName) => {
  return getFavorites().some(t => t.name === toolName);
};

/**
 * 记录使用历史
 */
const addHistory = (tool) => {
  let list = wx.getStorageSync(KEYS.HISTORY) || [];
  list = list.filter(t => t.name !== tool.name);
  list.unshift({ ...tool, time: Date.now() });
  if (list.length > 50) list = list.slice(0, 50);
  wx.setStorageSync(KEYS.HISTORY, list);
};

module.exports = { getFavorites, addFavorite, removeFavorite, isFavorite, addHistory };
```

### 3.4 TabBar 重构（4个标签）

```jsonc
// app.json tabBar 配置
{
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#1989fa",
    "backgroundColor": "#ffffff",
    "borderStyle": "black",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "工具",
        "iconPath": "images/tab-tools.png",
        "selectedIconPath": "images/tab-tools-active.png"
      },
      {
        "pagePath": "pages/favorites/favorites",
        "text": "收藏",
        "iconPath": "images/tab-fav.png",
        "selectedIconPath": "images/tab-fav-active.png"
      },
      {
        "pagePath": "pages/mine/mine",
        "text": "我的",
        "iconPath": "images/tab-mine.png",
        "selectedIconPath": "images/tab-mine-active.png"
      },
      {
        "pagePath": "pages/about/about",
        "text": "关于",
        "iconPath": "images/tab-about.png",
        "selectedIconPath": "images/tab-about-active.png"
      }
    ]
  }
}
```

### 3.5 用户增长设计

#### 分享机制
每个工具页面统一支持 `onShareAppMessage` 和 `onShareTimeline`：

```javascript
// 在 app.js 中定义全局分享默认行为
App({
  // ...existing code...
  globalData: {
    shareTitle: '万能工具箱 - 41款实用工具即开即用'
  }
});

// 每个工具页面只需：
Page({
  onShareAppMessage() {
    return {
      title: `${this.data.toolName} - 万能工具箱`,
      path: `/pages/${this.data.pageName}/${this.data.pageName}`
    };
  },
  onShareTimeline() {
    return {
      title: `${this.data.toolName} - 万能工具箱`,
      query: `from=timeline`
    };
  }
});
```

#### 收藏功能
- 首页每个工具长按可收藏
- 收藏页展示已收藏工具列表
- 使用 `wx.getStorageSync` 本地存储

### 3.6 广告变现

```jsonc
// 页面配置中声明广告组件
{
  "usingComponents": {},
  "adUnitId": "adunit-xxxx"  // 实际广告位ID
}
```

广告位规划：
- 首页底部 Banner 广告
- 工具结果页底部 Banner 广告
- 分包页面间插屏广告（使用频率低的页面）

---

## 四、性能优化策略

| 策略 | 实现方式 |
|------|---------|
| 分包加载 | 主包 < 1.5MB，工具按分包加载 |
| 预加载 | 首页 preloadRule 预加载高频分包 |
| 图片优化 | 使用 emoji 替代图片图标，减少资源体积 |
| 按需渲染 | 使用 wx:if 控制复杂组件的渲染时机 |
| setData 优化 | 合并 setData 调用，减少通信次数 |
| 长列表 | 星座百科等长列表使用虚拟列表 |

---

## 五、上线优先级

### P0 - 必须上线（第1周）
- [x] 首页工具列表
- [x] 计算器
- [x] 手电筒
- [x] 二维码生成/解析
- [x] 日期计算
- [ ] TabBar 重构（4标签）
- [ ] 公共组件 tool-cell
- [ ] 分享功能

### P1 - 核心体验（第2周）
- [ ] 收藏功能
- [ ] 搜索优化
- [ ] 分包配置
- [ ] 金额转大写
- [ ] JSON格式化
- [ ] LED弹幕

### P2 - 功能完善（第3周）
- [ ] 剩余所有工具页面
- [ ] 广告位接入
- [ ] 埋点统计
- [ ] 我的页面

### P3 - 增长运营（第4周）
- [ ] 使用历史
- [ ] 工具推荐
- [ ] 分享海报
- [ ] 数据分析

---

## 六、技术约束提醒

1. **域名白名单**：所有 wx.request 调用的域名需在小程序后台配置
2. **包体积**：主包 2MB 上限，分包 20MB 上限
3. **隐私合规**：身份证解析等工具需在隐私协议中声明
4. **内容安全**：LED弹幕等用户输入内容需接入内容安全检测
5. **广告合规**：广告不得遮挡功能区域，不得诱导点击
