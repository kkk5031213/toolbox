# 万能工具箱 - Code Wiki

> 本文档为「万能工具箱」微信小程序的代码知识库（Code Wiki），系统化梳理项目整体架构、主要模块职责、关键类与函数说明、依赖关系以及项目运行方式等关键信息，便于开发者快速理解与上手。

---

## 目录

1. [项目概述](#1-项目概述)
2. [项目结构](#2-项目结构)
3. [技术架构](#3-技术架构)
4. [核心模块职责](#4-核心模块职责)
5. [关键类与函数说明](#5-关键类与函数说明)
6. [依赖关系](#6-依赖关系)
7. [数据存储设计](#7-数据存储设计)
8. [工具页面实现模式](#8-工具页面实现模式)
9. [项目运行方式](#9-项目运行方式)
10. [测试体系](#10-测试体系)
11. [设计规范](#11-设计规范)
12. [相关文档](#12-相关文档)

---

## 1. 项目概述

### 1.1 项目简介

**万能工具箱**是一款微信小程序端的一站式工具集合，整合了 **41 款**高频实用工具，覆盖生活常用、图片处理、文本工具、趣味娱乐、开发者工具五大场景。无需下载 App，即开即用，且**完全无服务器依赖**，所有数据存储在本地。

| 属性 | 说明 |
|------|------|
| 项目名称 | toolbox-miniprogram（万能工具箱） |
| 版本 | v1.2.0 |
| 平台 | 微信小程序 |
| 框架 | 微信小程序原生框架（非 Taro/Uni-app） |
| AppID | `wx77c3864b2db4d58f` |
| 基础库版本 | 3.3.4 |
| 工具总数 | 41 款 |
| 服务器依赖 | 无（纯本地存储） |

### 1.2 核心价值

- 整合高频工具需求，减少用户切换成本
- 提供轻量化、无服务器依赖的工具使用体验
- 填补微信生态内一站式工具的空白

### 1.3 目标用户

学生群体、职场人士、家庭用户、开发者等广泛用户群体。

### 1.4 功能模块概览

| 模块 | 工具数量 | 说明 |
|------|---------|------|
| 生活常用 | 12 | 计算器、手电筒、号码查询、日期计算等日常工具 |
| 图片处理 | 9 | 裁剪、压缩、水印、格式转换等图片处理工具 |
| 文本工具 | 4 | 金额转大写、字数统计、文本替换、身份证解析 |
| 趣味娱乐 | 10 | 记分牌、星座、随机选号、LED 弹幕等娱乐工具 |
| 开发者工具 | 6 | JSON 格式化、时间戳、进制转换、密码生成等 |

---

## 2. 项目结构

```
工具箱/
├── miniprogram/                    # 小程序源码主目录
│   ├── app.js                      # 应用入口
│   ├── app.json                    # 全局配置（页面注册、TabBar、权限）
│   ├── app.wxss                    # 全局样式
│   ├── sitemap.json                # 搜索收录配置
│   ├── project.config.json         # 项目配置（AppID、编译选项）
│   ├── project.private.config.json # 项目私有配置
│   ├── ARCHITECTURE.md             # 架构设计文档
│   ├── TOOLS_GUIDE.md              # 工具功能详细规范
│   │
│   ├── components/                 # 公共组件（跨页面复用）
│   │   ├── tool-cell/              # 工具网格单元（支持长按收藏）
│   │   ├── search-bar/             # 搜索栏（带防抖）
│   │   ├── result-card/            # 结果展示卡片（支持复制）
│   │   └── category-section/       # 分类区块（带彩色指示器）
│   │
│   ├── utils/                      # 公共工具层
│   │   ├── common.js               # 通用工具函数（防抖、节流、复制等）
│   │   ├── storage.js              # 本地存储封装（收藏、历史、设置）
│   │   ├── tools-data.js           # 工具数据源（单一来源）
│   │   └── qrcode-lib.js           # 二维码生成库（第三方适配）
│   │
│   ├── pages/                      # 页面目录（45 个页面）
│   │   ├── index/                  # 首页（工具列表）
│   │   ├── favorites/              # 收藏页
│   │   ├── mine/                   # 我的页面
│   │   ├── about/                  # 关于页面
│   │   ├── calculator/             # 计算器（及其余 41 个工具页面）
│   │   └── ...
│   │
│   └── images/                     # 图标资源
│       ├── logo.png
│       └── tab-*.png               # TabBar 图标（8 张）
│
├── tests/                          # 单元测试
│   ├── setup.js                    # 测试环境模拟（wx、Page、Component）
│   ├── calculator.test.js          # 计算器测试
│   ├── common.test.js              # 通用工具测试
│   ├── datecalc.test.js            # 日期计算测试
│   └── storage.test.js             # 存储管理测试
│
├── coverage/                       # 测试覆盖率报告
├── PRD.md                          # 产品需求文档
├── package.json                    # npm 配置（仅 jest 依赖）
├── jest.config.js                  # Jest 测试配置
├── prototype.html                  # 原型设计稿
└── CODE_WIKI.md                    # 本文档
```

---

## 3. 技术架构

### 3.1 架构总览

```mermaid
graph TB
    A[用户] --> B[微信小程序前端]
    B --> C[本地存储 wx.Storage]
    B --> D[Canvas 2D API<br/>图片处理]
    B --> E[微信原生 API<br/>相机/麦克风/剪贴板等]
    B --> F[公共组件层<br/>components/]
    B --> G[工具函数层<br/>utils/]
    G --> C
    F --> G
```

### 3.2 技术栈

| 维度 | 技术选型 |
|------|---------|
| 前端框架 | 微信小程序原生框架（WXML + WXSS + JS） |
| 样式方案 | WXSS + CSS3（rpx 响应式单位） |
| 数据存储 | `wx.setStorage` / `wx.getStorage`（本地存储） |
| 图片处理 | Canvas 2D API |
| 图标方案 | Emoji 表情符号（减少资源体积） |
| 二维码 | 内置 qrcode-lib.js（基于 Kazuhiko Arase 的 MIT 库） |
| 单元测试 | Jest 29.7.0 |
| 模块规范 | CommonJS（`require` / `module.exports`） |

### 3.3 架构特点

1. **纯前端架构**：无后端服务器，所有数据本地存储，开箱即用
2. **组件化设计**：抽取 4 个公共组件，减少重复代码
3. **工具函数层**：统一封装通用逻辑（防抖、节流、复制、存储等）
4. **单一数据源**：所有工具列表数据集中在 `tools-data.js`，避免多处硬编码不一致
5. **Emoji 图标方案**：使用 Emoji 替代图片图标，显著减少包体积
6. **安全计算**：计算器等工具不使用 `eval`，采用安全的状态机解析

### 3.4 分层架构

```
┌─────────────────────────────────────────┐
│            页面层 (pages/)              │  ← 45 个页面
├─────────────────────────────────────────┤
│          组件层 (components/)           │  ← 4 个公共组件
├─────────────────────────────────────────┤
│        工具函数层 (utils/)              │  ← 4 个工具模块
├─────────────────────────────────────────┤
│         微信原生 API / Storage          │
└─────────────────────────────────────────┘
```

---

## 4. 核心模块职责

### 4.1 应用入口（app.js / app.json / app.wxss）

| 文件 | 职责 |
|------|------|
| [app.js](file:///d:/我的项目/工具箱/miniprogram/app.js) | 应用入口，定义 `onLaunch` 生命周期和 `globalData`（目前仅含 `userInfo`） |
| [app.json](file:///d:/我的项目/工具箱/miniprogram/app.json) | 全局配置：注册 45 个页面、TabBar（4 标签）、窗口样式、权限声明（相机、麦克风） |
| [app.wxss](file:///d:/我的项目/工具箱/miniprogram/app.wxss) | 全局样式：重置样式、通用容器、卡片、按钮、滚动条隐藏、安全区域适配 |

**app.json 关键配置**：

- **pages**：注册全部 45 个页面（4 个 TabBar 页 + 41 个工具页），首页 `pages/index/index` 为默认入口
- **tabBar**：4 个标签 —— 工具、收藏、我的、关于，主色 `#71A5FF`
- **window**：导航栏背景 `#71A5FF`，标题「万能工具箱」，背景 `#F9FAFB`
- **permission**：声明 `scope.camera`（手电筒）和 `scope.record`（噪音检测）权限

### 4.2 公共组件层（components/）

| 组件 | 路径 | 职责 |
|------|------|------|
| tool-cell | [components/tool-cell/](file:///d:/我的项目/工具箱/miniprogram/components/tool-cell) | 工具网格单元，支持点击跳转、长按收藏、收藏状态显示 |
| search-bar | [components/search-bar/](file:///d:/我的项目/工具箱/miniprogram/components/search-bar) | 搜索栏，带 200ms 防抖搜索、清除按钮、焦点状态 |
| result-card | [components/result-card/](file:///d:/我的项目/工具箱/miniprogram/components/result-card) | 结果展示卡片，支持标题、结果显示、一键复制 |
| category-section | [components/category-section/](file:///d:/我的项目/工具箱/miniprogram/components/category-section) | 分类区块，带彩色指示器、分类标题、工具计数 |

### 4.3 工具函数层（utils/）

| 模块 | 路径 | 职责 |
|------|------|------|
| common.js | [utils/common.js](file:///d:/我的项目/工具箱/miniprogram/utils/common.js) | 通用工具函数：防抖、节流、复制、随机数、日期格式化、确认框、状态栏高度、分类配色 |
| storage.js | [utils/storage.js](file:///d:/我的项目/工具箱/miniprogram/utils/storage.js) | 本地存储封装：收藏管理、使用历史、用户设置 |
| tools-data.js | [utils/tools-data.js](file:///d:/我的项目/工具箱/miniprogram/utils/tools-data.js) | 工具数据源（单一来源）：5 大分类、41 个工具的元数据 |
| qrcode-lib.js | [utils/qrcode-lib.js](file:///d:/我的项目/工具箱/miniprogram/utils/qrcode-lib.js) | 二维码生成库，基于 Kazuhiko Arase 的 qrcode-generator（MIT），适配小程序 CommonJS |

### 4.4 页面层（pages/）

#### TabBar 页面（4 个）

| 页面 | 路径 | 职责 |
|------|------|------|
| 首页 | [pages/index/](file:///d:/我的项目/工具箱/miniprogram/pages/index) | 工具分类展示、搜索过滤、最近使用、长按收藏 |
| 收藏 | [pages/favorites/](file:///d:/我的项目/工具箱/miniprogram/pages/favorites) | 已收藏工具列表、长按取消收藏、清空收藏、旧数据迁移 |
| 我的 | [pages/mine/](file:///d:/我的项目/工具箱/miniprogram/pages/mine) | 统计数据（工具数、收藏数、历史数）、清除缓存、分享 |
| 关于 | [pages/about/](file:///d:/我的项目/工具箱/miniprogram/pages/about) | 产品介绍、版本信息、分享 |

#### 工具页面（41 个）

按分类组织，每个工具页面独立包含 `.js` / `.json` / `.wxml` / `.wxss` 四件套。详见 [第 8 节：工具页面实现模式](#8-工具页面实现模式)。

---

## 5. 关键类与函数说明

### 5.1 utils/common.js

通用工具函数模块，导出以下函数与常量：

| 导出项 | 类型 | 说明 |
|--------|------|------|
| `debounce(fn, delay=300)` | Function | 防抖函数，延迟执行，只触发最后一次 |
| `throttle(fn, interval=300)` | Function | 节流函数，固定间隔内只执行一次 |
| `copyText(text, toast='已复制')` | Function | 复制文本到剪贴板，成功后显示 Toast |
| `randomInt(min, max)` | Function | 生成指定范围随机整数（含边界） |
| `formatDate(date, fmt='YYYY-MM-DD')` | Function | 日期格式化，支持 YYYY/MM/DD/HH/mm/ss 占位符 |
| `showConfirm(title, content)` | Function | 显示确认对话框，返回 `Promise<boolean>` |
| `getStatusBarHeight()` | Function | 获取系统状态栏高度，默认 20 |
| `getCategoryColor(name)` | Function | 根据分类名获取配色对象 `{bg, icon, text}` |
| `CATEGORY_COLORS` | Object | 5 大分类的配色常量表 |

**CATEGORY_COLORS 配色表**：

```javascript
{
  '生活常用':   { bg: '#EBF2FF', icon: '#71A5FF', text: '#2563EB' },
  '图片处理':   { bg: '#FEF5E7', icon: '#F5A623', text: '#B45309' },
  '文本工具':   { bg: '#E8F8F0', icon: '#34C77B', text: '#047857' },
  '趣味娱乐':   { bg: '#FDE8F0', icon: '#F06292', text: '#BE185D' },
  '开发者工具': { bg: '#F0ECFF', icon: '#9B7BFF', text: '#6D28D9' }
}
```

### 5.2 utils/storage.js

本地存储管理模块，封装收藏、历史、设置三类数据的读写。

**存储 Key 常量**：

```javascript
const KEYS = {
  FAVORITES: 'toolbox_favorites',  // 收藏列表
  HISTORY:   'toolbox_history',    // 使用历史
  SETTINGS:  'toolbox_settings'    // 用户设置
};
```

**导出函数**：

| 函数 | 说明 |
|------|------|
| `getFavorites()` | 获取收藏列表，异常时返回 `[]` |
| `addFavorite(tool)` | 添加收藏（去重，添加 `favoriteTime`），自动 Toast 提示 |
| `removeFavorite(toolName)` | 按工具名移除收藏 |
| `clearFavorites()` | 清空收藏（不弹 Toast，由调用方决定） |
| `toggleFavorite(tool)` | 切换收藏状态，返回当前是否已收藏 |
| `isFavorite(toolName)` | 判断是否已收藏 |
| `getHistory()` | 获取使用历史列表 |
| `addHistory(tool)` | 记录使用历史（去重、置顶、最多 50 条） |
| `clearHistory()` | 清空历史，自动 Toast |
| `getRecentTools(count=8)` | 获取最近使用的 N 个工具 |
| `getSettings()` | 获取用户设置对象 |
| `updateSettings(settings)` | 合并更新用户设置 |

**收藏对象结构**：

```javascript
{
  name: String,         // 工具名称（唯一标识）
  icon: String,         // Emoji 图标
  url: String,          // 页面路径
  category: String,     // 所属分类
  favoriteTime: Number  // 收藏时间戳（addFavorite 自动添加）
}
```

### 5.3 utils/tools-data.js

工具数据源模块，作为全应用工具列表的**单一来源**，避免多处硬编码不一致。

**导出项**：

| 导出项 | 类型 | 说明 |
|--------|------|------|
| `CATEGORIES` | Array | 5 大分类数组，每项含 `name` 和 `tools` |
| `ALL_TOOLS` | Array | 从 CATEGORIES 自动生成的扁平工具列表，每项附加 `category` 字段 |

**工具对象结构**：

```javascript
{
  name: String,      // 工具名称
  icon: String,      // Emoji 图标（Unicode 转义形式）
  url: String,       // 页面路径，如 '/pages/calculator/calculator'
  category: String   // 所属分类（仅 ALL_TOOLS 中存在）
}
```

**分类与工具数量**：

| 分类 | 工具数 |
|------|--------|
| 生活常用 | 12 |
| 图片处理 | 9 |
| 文本工具 | 4 |
| 趣味娱乐 | 10 |
| 开发者工具 | 6 |
| **合计** | **41** |

### 5.4 utils/qrcode-lib.js

二维码生成库，基于 [Kazuhiko Arase 的 qrcode-generator](https://github.com/nicol-ograve/qrcode-generator)（MIT 协议），适配微信小程序 CommonJS 模块。供 `pages/qrgen/` 二维码生成工具使用。

**核心 API**：

- `qrcode.addData(data)`：添加待编码数据
- `qrcode.make(typeNumber, errorCorrectLevel)`：生成二维码
- `qrcode.isDark(row, col)`：判断某模块是否为深色
- `qrcode.getModules()`：获取模块矩阵

**纠错等级**：L(7%) / M(15%) / Q(25%) / H(30%)

### 5.5 公共组件

#### tool-cell（工具网格单元）

[components/tool-cell/tool-cell.js](file:///d:/我的项目/工具箱/miniprogram/components/tool-cell/tool-cell.js)

| Properties | 类型 | 默认值 | 说明 |
|------------|------|--------|------|
| name | String | '' | 工具名称 |
| icon | String | '' | Emoji 图标 |
| url | String | '' | 跳转路径 |
| category | String | '' | 所属分类 |
| bgColor | String | '#EBF5FF' | 图标背景色 |

**Methods**：

- `onTap()`：点击跳转，同时记录使用历史
- `onLongPress()`：长按切换收藏状态
- `checkFavorite()`：检查并更新收藏状态（`attached` 和 `pageLifetimes.show` 时触发）

#### search-bar（搜索栏）

[components/search-bar/search-bar.js](file:///d:/我的项目/工具箱/miniprogram/components/search-bar/search-bar.js)

| Properties | 类型 | 默认值 |
|------------|------|--------|
| placeholder | String | '搜索工具' |
| value | String | '' |

**Events**：`search`（带 `{value}`）、`focus`、`blur`、`clear`

内部使用 `debounce` 创建 200ms 防抖搜索。

#### result-card（结果展示卡片）

[components/result-card/result-card.js](file:///d:/我的项目/工具箱/miniprogram/components/result-card/result-card.js)

| Properties | 类型 | 默认值 | 说明 |
|------------|------|--------|------|
| title | String | '' | 卡片标题 |
| showResult | Boolean | false | 是否显示结果 |
| copyable | Boolean | false | 是否可复制 |
| copyText | String | '' | 待复制文本 |

**Methods**：`onCopy()` —— 调用 `common.copyText` 复制内容。

#### category-section（分类区块）

[components/category-section/category-section.js](file:///d:/我的项目/工具箱/miniprogram/components/category-section/category-section.js)

| Properties | 类型 | 默认值 |
|------------|------|--------|
| title | String | '' |
| count | Number | 0 |
| indicatorColor | String | '#71A5FF' |

### 5.6 关键页面逻辑

#### pages/index/index.js（首页）

[pages/index/index.js](file:///d:/我的项目/工具箱/miniprogram/pages/index/index.js)

**核心方法**：

| 方法 | 说明 |
|------|------|
| `onLoad()` / `onShow()` | 初始化分类数据、加载最近使用工具 |
| `_loadRecentTools()` | 从 storage 加载最近 8 个工具 |
| `onRecentTap(e)` | 点击最近使用工具跳转 |
| `onToolTap(e)` | 点击工具：记录历史 + 跳转 |
| `onToolLongPress(e)` | 长按工具：切换收藏 |
| `processCategories()` | 处理分类数据，附加配色与收藏状态 |
| `onSearch(e)` | 搜索过滤工具（按名称匹配） |
| `onClearSearch()` | 清空搜索 |
| `onShareAppMessage()` / `onShareTimeline()` | 分享配置 |

#### pages/favorites/favorites.js（收藏页）

[pages/favorites/favorites.js](file:///d:/我的项目/工具箱/miniprogram/pages/favorites/favorites.js)

**核心方法**：

| 方法 | 说明 |
|------|------|
| `_migrateOldFavorites()` | 迁移旧版收藏数据（从 `favorites` key 迁移到 `toolbox_favorites`） |
| `loadFavorites()` | 加载收藏列表 |
| `onToolTap(e)` | 点击工具：记录历史 + 跳转 |
| `onToolLongPress(e)` | 长按取消收藏 |
| `onClearAll()` | 清空收藏（带确认对话框） |
| `goHome()` | 跳转首页 |

#### pages/mine/mine.js（我的）

[pages/mine/mine.js](file:///d:/我的项目/工具箱/miniprogram/pages/mine/mine.js)

**核心方法**：

| 方法 | 说明 |
|------|------|
| `loadStats()` | 加载统计数据（工具总数、收藏数、历史数） |
| `goFavorites()` | 跳转收藏页 |
| `clearCache()` | 清除缓存（仅清工具箱数据，不影响其他 storage） |
| `goAbout()` | 跳转关于页 |

#### pages/calculator/calculator.js（计算器）

[pages/calculator/calculator.js](file:///d:/我的项目/工具箱/miniprogram/pages/calculator/calculator.js)

**安全计算器**，不使用 `eval`，采用状态机模式。

**Data 状态**：

```javascript
{
  expression: '',        // 显示的表达式
  result: '0',           // 当前结果/输入
  currentNum: '',        // 当前正在输入的数字
  prevNum: '',           // 上一个操作数
  lastOp: '',            // 当前选中的运算符
  waitingForNum: false,  // 是否等待下一个数字输入
  justCalculated: false  // 刚刚按了等号
}
```

**核心方法**：

| 方法 | 说明 |
|------|------|
| `onNumber(e)` | 数字输入（支持等号后重置、长度限制 12 位） |
| `onDot()` | 小数点输入（防重复） |
| `onOperator(e)` | 运算符输入（支持连续运算、切换运算符） |
| `onEquals()` | 等号计算 |
| `onClear()` | 清除所有状态 |
| `onToggleSign()` | 正负号切换 |
| `onPercent()` | 百分比计算 |
| `_calculate(a, b, op)` | 安全计算核心（除以 0 返回 Infinity） |
| `_formatResult(num)` | 结果格式化（处理浮点精度、科学计数法、Error） |

---

## 6. 依赖关系

### 6.1 外部依赖

项目仅依赖 Jest 用于单元测试，**运行时无任何 npm 依赖**：

```json
{
  "devDependencies": {
    "jest": "^29.7.0"
  }
}
```

### 6.2 模块依赖图

```mermaid
graph TD
    subgraph 页面层
        INDEX[pages/index]
        FAV[pages/favorites]
        MINE[pages/mine]
        ABOUT[pages/about]
        TOOLS[41个工具页面]
    end

    subgraph 组件层
        TC[tool-cell]
        SB[search-bar]
        RC[result-card]
        CS[category-section]
    end

    subgraph 工具层
        COMMON[utils/common]
        STORAGE[utils/storage]
        DATA[utils/tools-data]
        QRLIB[utils/qrcode-lib]
    end

    INDEX --> COMMON
    INDEX --> STORAGE
    INDEX --> DATA
    FAV --> STORAGE
    FAV --> COMMON
    FAV --> DATA
    MINE --> STORAGE
    MINE --> COMMON
    MINE --> DATA

    TC --> STORAGE
    SB --> COMMON
    RC --> COMMON

    TOOLS --> COMMON
    TOOLS --> STORAGE
    QRGEN[pages/qrgen] --> QRLIB
```

### 6.3 依赖说明

| 模块 | 被依赖方 | 依赖方 |
|------|---------|--------|
| utils/common | 多数页面与组件 | 无 |
| utils/storage | index、favorites、mine、tool-cell 等 | utils/common（间接） |
| utils/tools-data | index、favorites、mine | 无 |
| utils/qrcode-lib | 仅 pages/qrgen | 无 |
| components/tool-cell | 部分页面 | utils/storage |
| components/search-bar | 部分页面 | utils/common |
| components/result-card | 多数工具结果页 | utils/common |

### 6.4 微信 API 依赖

项目使用的关键微信 API：

| API 类别 | 具体 API | 使用场景 |
|---------|---------|---------|
| 存储 | `wx.getStorageSync` / `wx.setStorageSync` / `wx.removeStorageSync` | 收藏、历史、设置 |
| 界面 | `wx.showToast` / `wx.showModal` | 提示、确认框 |
| 剪贴板 | `wx.setClipboardData` | 复制结果 |
| 导航 | `wx.navigateTo` / `wx.switchTab` | 页面跳转 |
| 系统 | `wx.getWindowInfo` | 状态栏高度 |
| 相机 | `scope.camera` | 手电筒、二维码扫描 |
| 录音 | `scope.record` | 噪音检测 |
| Canvas | Canvas 2D API | 图片处理、二维码绘制 |

---

## 7. 数据存储设计

### 7.1 存储 Key 规划

| Key | 用途 | 数据结构 |
|-----|------|---------|
| `toolbox_favorites` | 收藏列表 | `Array<Tool>` |
| `toolbox_history` | 使用历史 | `Array<Tool & {useTime}>` |
| `toolbox_settings` | 用户设置 | `Object` |

### 7.2 数据结构定义

**Tool 对象**（收藏与历史通用）：

```javascript
{
  name: String,         // 工具名称（唯一标识，用于去重）
  icon: String,         // Emoji 图标
  url: String,          // 页面路径
  category: String,     // 所属分类
  favoriteTime: Number, // 收藏时间戳（仅收藏）
  useTime: Number       // 使用时间戳（仅历史）
}
```

### 7.3 存储策略

| 数据 | 策略 |
|------|------|
| 收藏 | 无数量限制，按收藏时间倒序，去重（按 name） |
| 历史 | 最多 50 条，按使用时间倒序，去重后置顶 |
| 设置 | 浅合并更新（`{...current, ...new}`） |

### 7.4 数据迁移

[favorites.js](file:///d:/我的项目/工具箱/miniprogram/pages/favorites/favorites.js) 中的 `_migrateOldFavorites()` 方法实现了从旧版收藏数据（`favorites` key 下的字符串数组）到新版（`toolbox_favorites` key 下的对象数组）的迁移，保证版本升级时的数据兼容性。

---

## 8. 工具页面实现模式

### 8.1 页面四件套

每个工具页面由 4 个同名文件组成：

| 文件 | 作用 |
|------|------|
| `xxx.js` | 页面逻辑（Page 构造器） |
| `xxx.json` | 页面配置（导航栏标题、组件引用） |
| `xxx.wxml` | 页面结构（WXML 模板） |
| `xxx.wxss` | 页面样式（WXSS） |

### 8.2 通用实现模式

大多数工具页面遵循以下模式：

1. **输入区**：圆角输入框、选择器、滑块等
2. **操作区**：主按钮（渐变背景）、辅助按钮
3. **结果区**：使用 `result-card` 组件或自定义卡片展示结果
4. **复制功能**：调用 `common.copyText` 复制结果
5. **错误处理**：输入校验 + `wx.showToast` 提示

### 8.3 工具分类详解

#### 生活常用（12 个）

| 工具 | 路由 | 核心实现 |
|------|------|---------|
| 计算器 | /pages/calculator/calculator | 状态机安全计算，不使用 eval |
| SOS手电筒 | /pages/flashlight/flashlight | 屏幕亮度调节 + 常亮 |
| 号码大全 | /pages/phonebook/phonebook | 静态号码数据 + 拨号 |
| 日期计算 | /pages/datecalc/datecalc | 日期差/加减，含工作日计算 |
| 节日倒计时 | /pages/countdown/countdown | 实时倒计时 |
| 安全期计算 | /pages/safeperiod/safeperiod | 排卵期推算 |
| 番茄专注 | /pages/pomodoro/pomodoro | 环形进度计时器 |
| 二维码解析 | /pages/qrscan/qrscan | 摄像头扫码 + 相册识别 |
| 保质期计算 | /pages/shelflife/shelflife | 状态标识（新鲜/临期/过期） |
| 身材评估 | /pages/bmi/bmi | BMI = 体重 / 身高² |
| 房贷计算器 | /pages/mortgage/mortgage | 等额本息/等额本金 |
| 车牌归属地 | /pages/platenumber/platenumber | 车牌前缀查询 |

#### 图片处理（9 个）

| 工具 | 路由 | 核心实现 |
|------|------|---------|
| 图片裁剪 | /pages/imagecrop/imagecrop | Canvas + 手势缩放 |
| 图片压缩 | /pages/imagecompress/imagecompress | Canvas 质量压缩 |
| 九宫格切图 | /pages/gridcut/gridcut | Canvas 切割 3×3 |
| 图片拼接 | /pages/imagestitch/imagestitch | Canvas 横向/纵向拼接 |
| 图片加水印 | /pages/watermark/watermark | Canvas 文字绘制 |
| 图片格式转换 | /pages/imageconvert/imageconvert | Canvas 格式转换 |
| 头像加装饰 | /pages/avatardecor/avatardecor | Canvas 装饰叠加 |
| 二维码生成 | /pages/qrgen/qrgen | qrcode-lib.js 生成 |
| 图片取色器 | /pages/colorpicker/colorpicker | Canvas 像素取色 |

#### 文本工具（4 个）

| 工具 | 路由 | 核心实现 |
|------|------|---------|
| 金额转大写 | /pages/amount/amount | 数字→中文大写转换 |
| 字数统计 | /pages/textcount/textcount | 中英文分别统计 |
| 文本替换 | /pages/textreplace/textreplace | 支持正则替换 |
| 身份证解析 | /pages/idcard/idcard | 地区码+生日+校验码解析 |

#### 趣味娱乐（10 个）

| 工具 | 路由 | 核心实现 |
|------|------|---------|
| 比赛记分牌 | /pages/scoreboard/scoreboard | 加减分动画 |
| 星座百科 | /pages/constellation/constellation | 日期范围匹配 |
| 随机选号 | /pages/randomnum/randomnum | randomInt 生成 |
| 脑筋急转弯 | /pages/riddle/riddle | 题库 + 翻转动画 |
| 翅膀昵称 | /pages/fancyname/fancyname | Unicode 特殊字符 |
| 到账语音 | /pages/arrivalsound/arrivalsound | 音频播放 |
| LED弹幕 | /pages/led/led | 全屏滚动文字 |
| 手机清灰 | /pages/cleandust/cleandust | 特定频率音频 |
| 噪音检测 | /pages/noise/noise | 麦克风录音 + 分贝计算 |
| 三字经 | /pages/sanzijing/sanzijing | 分章节阅读 |

#### 开发者工具（6 个）

| 工具 | 路由 | 核心实现 |
|------|------|---------|
| JSON格式化 | /pages/jsonformat/jsonformat | JSON.parse + 美化 |
| 时间戳转换 | /pages/timestamp/timestamp | 秒/毫秒互转 |
| 进制转换 | /pages/radixconvert/radixconvert | 2/8/10/16 进制互转 |
| 字节单位转换 | /pages/byteconvert/byteconvert | 1024 进制换算 |
| 调色板 | /pages/palette/palette | HEX/RGB/HSL 互转 |
| 随机密码 | /pages/passwordgen/passwordgen | 安全随机数生成 |

---

## 9. 项目运行方式

### 9.1 环境准备

| 工具 | 版本要求 | 用途 |
|------|---------|------|
| 微信开发者工具 | 最新稳定版 | 小程序开发、预览、上传 |
| Node.js | 建议 16+ | 运行单元测试 |
| npm | 随 Node 安装 | 安装测试依赖 |

### 9.2 开发流程

1. **克隆项目**：将项目代码下载到本地

2. **导入项目**：
   - 打开微信开发者工具
   - 选择「导入项目」
   - 项目目录指向 `miniprogram/` 的**父目录**（即项目根目录）
   - AppID 填写 `wx77c3864b2db4d58f`（或使用测试号）
   - 项目名称：万能工具箱

3. **安装测试依赖**（可选，仅运行单元测试时需要）：

   ```bash
   npm install
   ```

4. **开发预览**：
   - 微信开发者工具会自动编译
   - 在模拟器中查看效果
   - 点击「预览」生成二维码，可用手机扫码体验

### 9.3 测试命令

```bash
# 运行所有测试
npm test

# 监听模式运行测试
npm run test:watch

# 生成测试覆盖率报告
npm run test:coverage
```

测试覆盖率报告输出至 `coverage/` 目录，阈值要求：分支/函数/行/语句覆盖率均 ≥ 80%。

### 9.4 上线发布

1. 在微信开发者工具中点击「上传」
2. 填写版本号和项目备注
3. 登录微信公众平台提交审核
4. 审核通过后发布

### 9.5 注意事项

- **包体积**：主包上限 2MB，总包上限 20MB。当前架构文档建议未来按分包策略优化（主包 < 1.5MB）
- **域名白名单**：所有 `wx.request` 调用的域名需在小程序后台配置（本项目无网络请求，无需配置）
- **隐私合规**：身份证解析等工具需在隐私协议中声明
- **内容安全**：LED 弹幕等用户输入内容需接入内容安全检测

---

## 10. 测试体系

### 10.1 测试框架

- **测试框架**：Jest 29.7.0
- **测试环境**：Node
- **配置文件**：[jest.config.js](file:///d:/我的项目/工具箱/jest.config.js)
- **测试文件位置**：`tests/*.test.js`
- **模块路径映射**：`@/*` → `miniprogram/*`

### 10.2 测试环境模拟

[tests/setup.js](file:///d:/我的项目/工具箱/tests/setup.js) 模拟了微信小程序运行环境：

| 全局对象 | 模拟内容 |
|---------|---------|
| `global.wx` | Storage、Toast、Modal、Clipboard、WindowInfo 等 API |
| `global.Page` | Page 构造器（返回配置对象） |
| `global.Component` | Component 构造器（返回配置对象） |
| `global.App` | App 构造器（返回配置对象） |
| `global.console` | 静默 log/warn/error |

### 10.3 测试覆盖

| 测试文件 | 覆盖模块 | 测试内容 |
|---------|---------|---------|
| [calculator.test.js](file:///d:/我的项目/工具箱/tests/calculator.test.js) | pages/calculator | `_calculate` 安全计算、`_formatResult` 结果格式化 |
| [common.test.js](file:///d:/我的项目/工具箱/tests/common.test.js) | utils/common | 防抖、节流、随机数、日期格式化、复制、确认框、分类颜色 |
| [datecalc.test.js](file:///d:/我的项目/工具箱/tests/datecalc.test.js) | pages/datecalc | 日期差计算、日期加减 |
| [storage.test.js](file:///d:/我的项目/工具箱/tests/storage.test.js) | utils/storage | 收藏管理、使用历史、设置管理 |

### 10.4 测试策略

- **核心逻辑测试**：计算器、日期计算等核心算法通过提取内部方法直接测试
- **Mock 策略**：所有微信 API 通过 `jest.fn()` 模拟，避免依赖真实环境
- **边界测试**：覆盖空值、异常、边界情况（如除以 0、超长数字、存储错误等）
- **覆盖率阈值**：全局分支/函数/行/语句覆盖率均要求 ≥ 80%

---

## 11. 设计规范

### 11.1 颜色规范

| 用途 | 颜色值 | 说明 |
|------|--------|------|
| 主色调 | `#71A5FF` | 按钮、链接、强调色（导航栏） |
| 成功色 | `#10B981` | 成功状态 |
| 警告色 | `#F59E0B` | 警告状态 |
| 错误色 | `#EF4444` | 错误状态 |
| 背景色 | `#F9FAFB` | 页面背景 |
| 卡片色 | `#FFFFFF` | 卡片背景 |
| 主文字 | `#1F2937` | 主要文字 |
| 次文字 | `#6B7280` | 次要文字 |
| 辅助文字 | `#9CA3AF` | 辅助说明 |

### 11.2 分类配色方案

| 分类 | 指示器色 | 背景色 | 文字色 |
|------|---------|--------|--------|
| 生活常用 | `#71A5FF` | `#EBF2FF` | `#2563EB` |
| 图片处理 | `#F5A623` | `#FEF5E7` | `#B45309` |
| 文本工具 | `#34C77B` | `#E8F8F0` | `#047857` |
| 趣味娱乐 | `#F06292` | `#FDE8F0` | `#BE185D` |
| 开发者工具 | `#9B7BFF` | `#F0ECFF` | `#6D28D9` |

### 11.3 字体规范

| 用途 | 大小 | 重量 |
|------|------|------|
| 大标题 | 36rpx | 700 |
| 标题 | 32rpx | 600 |
| 正文 | 28rpx | 400 |
| 辅助文字 | 24rpx | 400 |
| 小字 | 22rpx | 400 |

字体族：`-apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif`

### 11.4 间距与圆角

| 用途 | 间距/圆角 |
|------|----------|
| 页面边距 | 32rpx |
| 卡片间距 | 24rpx |
| 元素间距 | 16rpx |
| 卡片圆角 | 24rpx |
| 按钮圆角 | 40rpx |
| 输入框圆角 | 16rpx |

### 11.5 全局样式类

[app.wxss](file:///d:/我的项目/工具箱/miniprogram/app.wxss) 提供以下通用类：

| 类名 | 用途 |
|------|------|
| `.container` | 通用容器（min-height: 100vh） |
| `.card` | 通用卡片（白底、圆角、阴影） |
| `.btn-primary` | 主按钮（蓝色渐变、圆角、阴影） |
| `.ellipsis` | 单行文本省略 |
| `.ellipsis-2` | 两行文本省略 |
| `.safe-area-bottom` | 底部安全区域适配 |

---

## 12. 相关文档

| 文档 | 路径 | 说明 |
|------|------|------|
| 产品需求文档 | [PRD.md](file:///d:/我的项目/工具箱/PRD.md) | 完整产品需求，含功能模块、路由定义、项目结构 |
| 架构设计文档 | [miniprogram/ARCHITECTURE.md](file:///d:/我的项目/工具箱/miniprogram/ARCHITECTURE.md) | 技术架构、分包策略、组件设计、性能优化 |
| 工具功能规范 | [miniprogram/TOOLS_GUIDE.md](file:///d:/我的项目/工具箱/miniprogram/TOOLS_GUIDE.md) | 41 个工具的详细功能规范与界面元素 |
| 代码知识库 | [CODE_WIKI.md](file:///d:/我的项目/工具箱/CODE_WIKI.md) | 本文档 |

---

## 附录：核心流程

### A.1 用户使用流程

```mermaid
flowchart TD
    A[打开小程序] --> B[首页工具列表]
    B --> C{选择工具}
    C --> D[进入工具页面]
    D --> E[使用工具功能]
    E --> F[复制结果/返回]
    F --> G[返回首页]
    B --> H[长按收藏]
    H --> I[收藏页查看]
    B --> J[搜索工具]
    J --> C
```

### A.2 收藏功能流程

```mermaid
flowchart LR
    A[首页/收藏页] --> B[长按工具]
    B --> C{是否已收藏}
    C -->|否| D[添加到收藏]
    C -->|是| E[移除收藏]
    D --> F[Toast 提示已收藏]
    E --> G[Toast 提示已取消]
    F --> H[更新收藏状态]
    G --> H
```

### A.3 使用历史记录流程

```mermaid
flowchart LR
    A[点击工具] --> B[storage.addHistory]
    B --> C[去重已有记录]
    C --> D[置顶新记录]
    D --> E{历史数量 > 50?}
    E -->|是| F[截断至 50 条]
    E -->|否| G[保存]
    F --> G
    G --> H[首页显示最近使用]
```

---

> 本文档基于项目源码与现有文档（PRD.md、ARCHITECTURE.md、TOOLS_GUIDE.md）整理生成，版本对应小程序 v1.2.0。如项目迭代更新，请同步维护本文档。
