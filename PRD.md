# 万能工具箱微信小程序 - PRD文档

## 1. 产品概述

**万能工具箱**是一款微信小程序端的一站式工具集合，旨在为用户提供便捷、高效的各类实用工具，覆盖生活、图片处理、文本、娱乐、开发等多个场景，无需下载App，即开即用。

- **核心价值**：整合高频工具需求，减少用户切换成本，提供轻量化、无服务器依赖的工具使用体验
- **目标用户**：学生群体、职场人士、家庭用户、开发者等广泛用户群体
- **市场价值**：填补微信生态内一站式工具的空白，满足用户碎片化工具使用需求
- **工具总数**：41款实用工具

---

## 2. 核心功能

### 2.1 用户角色
| 角色 | 核心权限 |
|------|----------|
| 普通用户 | 浏览和使用所有工具功能 |

### 2.2 功能模块

| 模块 | 工具数量 | 说明 |
|------|---------|------|
| 生活常用 | 12 | 计算器、手电筒、号码查询、日期计算等日常工具 |
| 图片处理 | 9 | 裁剪、压缩、水印、格式转换等图片处理工具 |
| 文本工具 | 4 | 金额转大写、字数统计、文本替换、身份证解析 |
| 趣味娱乐 | 10 | 记分牌、星座、随机选号、LED弹幕等娱乐工具 |
| 开发者工具 | 6 | JSON格式化、时间戳、进制转换、密码生成等 |

### 2.3 TabBar 页面

| 页面 | 功能 |
|------|------|
| 工具 (首页) | 工具分类展示、搜索功能、最近使用 |
| 收藏 | 已收藏工具列表、清空收藏 |
| 我的 | 统计数据、使用历史、分享功能、设置 |
| 关于 | 产品介绍、功能特点、版本信息 |

---

## 3. 工具分类详情

### 3.1 生活常用 (12个工具)

| 工具名称 | 路由 | 功能描述 |
|---------|------|---------|
| 计算器 | /pages/calculator/calculator | 基础四则运算、百分比、正负号 |
| SOS手电筒 | /pages/flashlight/flashlight | 一键开关、屏幕常亮照明 |
| 号码大全 | /pages/phonebook/phonebook | 常用服务号码查询 |
| 日期计算 | /pages/datecalc/datecalc | 日期差计算、工作日计算 |
| 节日倒计时 | /pages/countdown/countdown | 重要节日倒计时显示 |
| 安全期计算 | /pages/safeperiod/safeperiod | 女性安全期计算 |
| 番茄专注 | /pages/pomodoro/pomodoro | 番茄工作法计时器 |
| 二维码解析 | /pages/qrscan/qrscan | 扫码识别二维码内容 |
| 保质期计算 | /pages/shelflife/shelflife | 食品保质期计算 |
| 身材评估 | /pages/bmi/bmi | BMI计算与身材评估 |
| 房贷计算器 | /pages/mortgage/mortgage | 等额本息/等额本金计算 |
| 车牌归属地 | /pages/platenumber/platenumber | 车牌号归属地查询 |

### 3.2 图片处理 (9个工具)

| 工具名称 | 路由 | 功能描述 |
|---------|------|---------|
| 图片裁剪 | /pages/imagecrop/imagecrop | 图片自由裁剪 |
| 图片压缩 | /pages/imagecompress/imagecompress | 图片大小压缩 |
| 九宫格切图 | /pages/gridcut/gridcut | 图片切割为九宫格 |
| 图片拼接 | /pages/imagestitch/imagestitch | 多张图片拼接 |
| 图片加水印 | /pages/watermark/watermark | 图片添加文字水印 |
| 图片格式转换 | /pages/imageconvert/imageconvert | 图片格式转换 |
| 头像加装饰 | /pages/avatardecor/avatardecor | 头像添加装饰效果 |
| 二维码生成 | /pages/qrgen/qrgen | 文本转二维码图片 |
| 图片取色器 | /pages/colorpicker/colorpicker | 提取图片颜色值 |

### 3.3 文本工具 (4个工具)

| 工具名称 | 路由 | 功能描述 |
|---------|------|---------|
| 金额转大写 | /pages/amount/amount | 数字金额转中文大写 |
| 字数统计 | /pages/textcount/textcount | 文本字数、字符统计 |
| 文本替换 | /pages/textreplace/textreplace | 文本内容查找替换 |
| 身份证解析 | /pages/idcard/idcard | 解析生日、性别、籍贯 |

### 3.4 趣味娱乐 (10个工具)

| 工具名称 | 路由 | 功能描述 |
|---------|------|---------|
| 比赛记分牌 | /pages/scoreboard/scoreboard | 体育比赛记分 |
| 星座百科 | /pages/constellation/constellation | 星座运势查询 |
| 随机选号 | /pages/randomnum/randomnum | 随机号码生成 |
| 脑筋急转弯 | /pages/riddle/riddle | 趣味问答游戏 |
| 翅膀昵称 | /pages/fancyname/fancyname | 特殊字符昵称生成 |
| 到账语音 | /pages/arrivalsound/arrivalsound | 微信到账语音播放 |
| LED弹幕 | /pages/led/led | 自定义滚动弹幕效果 |
| 手机清灰 | /pages/cleandust/cleandust | 手机扬声器清灰 |
| 噪音检测 | /pages/noise/noise | 环境噪音检测 |
| 三字经 | /pages/sanzijing/sanzijing | 三字经学习阅读 |

### 3.5 开发者工具 (6个工具)

| 工具名称 | 路由 | 功能描述 |
|---------|------|---------|
| JSON格式化 | /pages/jsonformat/jsonformat | JSON格式化与压缩 |
| 时间戳转换 | /pages/timestamp/timestamp | 时间戳与日期互转 |
| 进制转换 | /pages/radixconvert/radixconvert | 二/八/十/十六进制转换 |
| 字节单位转换 | /pages/byteconvert/byteconvert | B/KB/MB/GB单位转换 |
| 调色板 | /pages/palette/palette | 颜色选择与转换 |
| 随机密码 | /pages/passwordgen/passwordgen | 随机密码生成器 |

---

## 4. 用户界面设计

### 4.1 设计风格

- **主色调**：#3B82F6 (蓝色)
- **辅色调**：#F9FAFB (背景)、#1F2937 (文字)
- **按钮风格**：圆角矩形、渐变色
- **字体**：系统默认字体 (-apple-system, PingFang SC, Microsoft YaHei)
- **布局风格**：卡片式布局、网格展示
- **图标风格**：Emoji 表情符号

### 4.2 分类配色方案

| 分类 | 指示器颜色 | 背景色 |
|------|-----------|--------|
| 生活常用 | #3B82F6 (蓝) | #EFF6FF |
| 图片处理 | #F59E0B (黄) | #FEF3C7 |
| 文本工具 | #10B981 (绿) | #ECFDF5 |
| 趣味娱乐 | #EC4899 (粉) | #FDF2F8 |
| 开发者工具 | #8B5CF6 (紫) | #F5F3FF |

### 4.3 页面设计概述

| 页面名称 | 模块名称 | UI元素 |
|---------|---------|--------|
| 首页 | 搜索栏 | 渐变背景、圆角输入框、清除按钮 |
| 首页 | 分类标题 | 彩色指示器、工具计数 |
| 首页 | 工具网格 | 4列布局、圆角卡片、Emoji图标 |
| 工具页面 | 输入区域 | 圆角输入框、边框高亮 |
| 工具页面 | 结果区域 | 卡片式展示、复制按钮 |
| 收藏页 | 工具列表 | 网格展示、清空功能 |
| 我的页 | 统计数据 | 卡片式展示、数字高亮 |

---

## 5. 核心流程

### 5.1 用户使用流程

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
```

### 5.2 收藏功能流程

```mermaid
flowchart LR
    A[首页] --> B[长按工具]
    B --> C[收藏成功]
    C --> D[收藏页]
    D --> E[点击使用]
    D --> F[清空收藏]
```

---

## 6. 技术架构

### 6.1 架构设计

```mermaid
graph TB
    A[用户] --> B[微信小程序前端]
    B --> C[本地存储]
    B --> D[Canvas API]
    B --> E[微信API]
    B --> F[公共组件]
    B --> G[工具函数层]
```

### 6.2 技术说明

- **前端框架**：微信小程序原生框架
- **样式方案**：WXSS + CSS3
- **数据存储**：wx.setStorage（本地存储）
- **图片处理**：Canvas 2D API
- **图标方案**：Emoji 表情符号

### 6.3 公共组件

| 组件名 | 路径 | 功能 |
|-------|------|------|
| tool-cell | /components/tool-cell | 工具网格单元，支持长按收藏 |
| search-bar | /components/search-bar | 搜索栏，带防抖搜索 |
| result-card | /components/result-card | 结果展示卡片，支持复制 |
| category-section | /components/category-section | 分类区块，带彩色指示器 |

### 6.4 公共工具层

| 文件名 | 路径 | 功能 |
|-------|------|------|
| common.js | /utils/common.js | 防抖、节流、复制、日期格式化 |
| storage.js | /utils/storage.js | 收藏、历史、设置管理 |

---

## 7. 路由定义

### 7.1 TabBar 页面

| 路由 | 页面文件 | 描述 |
|------|---------|------|
| / | pages/index/index | 首页工具列表 |
| /favorites | pages/favorites/favorites | 收藏页 |
| /mine | pages/mine/mine | 我的页面 |
| /about | pages/about/about | 关于我们 |

### 7.2 生活常用工具

| 路由 | 页面文件 | 描述 |
|------|---------|------|
| /calculator | pages/calculator/calculator | 计算器 |
| /flashlight | pages/flashlight/flashlight | 手电筒 |
| /phonebook | pages/phonebook/phonebook | 号码大全 |
| /datecalc | pages/datecalc/datecalc | 日期计算 |
| /countdown | pages/countdown/countdown | 节日倒计时 |
| /safeperiod | pages/safeperiod/safeperiod | 安全期计算 |
| /pomodoro | pages/pomodoro/pomodoro | 番茄专注 |
| /qrscan | pages/qrscan/qrscan | 二维码解析 |
| /shelflife | pages/shelflife/shelflife | 保质期计算 |
| /bmi | pages/bmi/bmi | 身材评估 |
| /mortgage | pages/mortgage/mortgage | 房贷计算器 |
| /platenumber | pages/platenumber/platenumber | 车牌归属地 |

### 7.3 图片处理工具

| 路由 | 页面文件 | 描述 |
|------|---------|------|
| /imagecrop | pages/imagecrop/imagecrop | 图片裁剪 |
| /imagecompress | pages/imagecompress/imagecompress | 图片压缩 |
| /gridcut | pages/gridcut/gridcut | 九宫格切图 |
| /imagestitch | pages/imagestitch/imagestitch | 图片拼接 |
| /watermark | pages/watermark/watermark | 图片加水印 |
| /imageconvert | pages/imageconvert/imageconvert | 图片格式转换 |
| /avatardecor | pages/avatardecor/avatardecor | 头像加装饰 |
| /qrgen | pages/qrgen/qrgen | 二维码生成 |
| /colorpicker | pages/colorpicker/colorpicker | 图片取色器 |

### 7.4 文本工具

| 路由 | 页面文件 | 描述 |
|------|---------|------|
| /amount | pages/amount/amount | 金额转大写 |
| /textcount | pages/textcount/textcount | 字数统计 |
| /textreplace | pages/textreplace/textreplace | 文本替换 |
| /idcard | pages/idcard/idcard | 身份证解析 |

### 7.5 趣味娱乐工具

| 路由 | 页面文件 | 描述 |
|------|---------|------|
| /scoreboard | pages/scoreboard/scoreboard | 比赛记分牌 |
| /constellation | pages/constellation/constellation | 星座百科 |
| /randomnum | pages/randomnum/randomnum | 随机选号 |
| /riddle | pages/riddle/riddle | 脑筋急转弯 |
| /fancyname | pages/fancyname/fancyname | 翅膀昵称 |
| /arrivalsound | pages/arrivalsound/arrivalsound | 到账语音 |
| /led | pages/led/led | LED弹幕 |
| /cleandust | pages/cleandust/cleandust | 手机清灰 |
| /noise | pages/noise/noise | 噪音检测 |
| /sanzijing | pages/sanzijing/sanzijing | 三字经 |

### 7.6 开发者工具

| 路由 | 页面文件 | 描述 |
|------|---------|------|
| /jsonformat | pages/jsonformat/jsonformat | JSON格式化 |
| /timestamp | pages/timestamp/timestamp | 时间戳转换 |
| /radixconvert | pages/radixconvert/radixconvert | 进制转换 |
| /byteconvert | pages/byteconvert/byteconvert | 字节单位转换 |
| /palette | pages/palette/palette | 调色板 |
| /passwordgen | pages/passwordgen/passwordgen | 随机密码 |

---

## 8. 项目结构

```
miniprogram/
├── app.js                        # 入口文件
├── app.json                      # 全局配置
├── app.wxss                      # 全局样式
├── components/                   # 公共组件
│   ├── tool-cell/                # 工具网格单元
│   ├── search-bar/               # 搜索栏
│   ├── result-card/              # 结果展示卡片
│   └── category-section/         # 分类区块
├── utils/                        # 工具函数
│   ├── common.js                 # 通用工具
│   └── storage.js                # 存储管理
├── pages/                        # TabBar页面
│   ├── index/                    # 首页
│   ├── favorites/                # 收藏页
│   ├── mine/                     # 我的页面
│   └── about/                    # 关于页面
├── pages/                        # 工具页面
│   ├── calculator/               # 计算器
│   ├── flashlight/               # 手电筒
│   ├── phonebook/                # 号码大全
│   ├── datecalc/                 # 日期计算
│   ├── countdown/                # 节日倒计时
│   ├── safeperiod/               # 安全期计算
│   ├── pomodoro/                 # 番茄专注
│   ├── qrscan/                   # 二维码解析
│   ├── shelflife/                # 保质期计算
│   ├── bmi/                      # 身材评估
│   ├── mortgage/                 # 房贷计算器
│   ├── platenumber/              # 车牌归属地
│   ├── imagecrop/                # 图片裁剪
│   ├── imagecompress/            # 图片压缩
│   ├── gridcut/                  # 九宫格切图
│   ├── imagestitch/              # 图片拼接
│   ├── watermark/                # 图片加水印
│   ├── imageconvert/             # 图片格式转换
│   ├── avatardecor/              # 头像加装饰
│   ├── qrgen/                    # 二维码生成
│   ├── colorpicker/              # 图片取色器
│   ├── amount/                   # 金额转大写
│   ├── textcount/                # 字数统计
│   ├── textreplace/              # 文本替换
│   ├── idcard/                   # 身份证解析
│   ├── scoreboard/               # 比赛记分牌
│   ├── constellation/            # 星座百科
│   ├── randomnum/                # 随机选号
│   ├── riddle/                   # 脑筋急转弯
│   ├── fancyname/                # 翅膀昵称
│   ├── arrivalsound/             # 到账语音
│   ├── led/                      # LED弹幕
│   ├── cleandust/                # 手机清灰
│   ├── noise/                    # 噪音检测
│   ├── sanzijing/                # 三字经
│   ├── jsonformat/               # JSON格式化
│   ├── timestamp/                # 时间戳转换
│   ├── radixconvert/             # 进制转换
│   ├── byteconvert/              # 字节单位转换
│   ├── palette/                  # 调色板
│   └── passwordgen/              # 随机密码
└── images/                       # 图标资源
    ├── tab-tools.png             # Tab图标-工具
    ├── tab-tools-active.png      # Tab图标-工具(激活)
    ├── tab-fav.png               # Tab图标-收藏
    ├── tab-fav-active.png        # Tab图标-收藏(激活)
    ├── tab-mine.png              # Tab图标-我的
    ├── tab-mine-active.png       # Tab图标-我的(激活)
    ├── tab-about.png             # Tab图标-关于
    └── tab-about-active.png      # Tab图标-关于(激活)
```

---

## 9. 开发计划

| 阶段 | 时间 | 任务 |
|------|------|------|
| 第一阶段 | 第1-2周 | 项目初始化、首页开发、核心工具（计算器、日期计算） |
| 第二阶段 | 第3-4周 | 生活常用工具、图片处理工具开发 |
| 第三阶段 | 第5-6周 | 文本工具、趣味娱乐工具开发 |
| 第四阶段 | 第7周 | 开发者工具、测试、上线准备 |
| 第五阶段 | 第8周 | 正式上线、运营推广 |

---

## 10. 质量保障

- **代码规范**：遵循微信小程序开发规范
- **组件复用**：公共组件抽取，减少重复代码
- **测试覆盖**：核心功能单元测试
- **兼容性测试**：覆盖主流机型和微信版本
- **性能优化**：首屏加载优化、防抖搜索
- **用户体验**：收藏功能、使用历史、分享支持

---

## 11. 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-06-04 | v1.0.0 | 初始版本，完成全部41个工具开发 |
| 2026-06-04 | v1.1.0 | 架构优化：新增组件化、收藏功能、TabBar重构 |
| 2026-06-05 | v1.2.0 | 新增工具功能详细规范文档 TOOLS_GUIDE.md |

---

## 12. 相关文档

| 文档 | 路径 | 说明 |
|------|------|------|
| 产品需求文档 | PRD.md | 本文档 |
| 架构设计文档 | miniprogram/ARCHITECTURE.md | 技术架构和分包策略 |
| 工具功能规范 | miniprogram/TOOLS_GUIDE.md | 41个工具的详细功能规范 |
