# 跨境全域 AI 一体化系统 - 部署指南

## 项目概述

多 AI 模型集成 · 跨境全域 AI 生图 + SEO + 广告文案 + AI 落地页 + 合规检测一体化系统

## 在线访问地址

| 部署方式 | 访问地址 | 状态 |
|---------|---------|------|
| Cloudflare Pages | https://ai-platform-15f.pages.dev | ✅ 已上线 |
| Cloudflare Workers | https://ai-cross-border.joey2023yya.workers.dev | ✅ 已上线 |
| 自定义域名 | https://ai.whatsappqf.online | ⏳ 需手动绑定 CNAME |

## 自定义域名绑定（ai.whatsappqf.online）

你的 Cloudflare API Token 权限不包含 DNS 记录编辑权限，需要在 Cloudflare 控制台手动操作：

### 步骤 1：删除旧 DNS 记录
1. 登录 https://dash.cloudflare.com
2. 点击进入 **whatsappqf.online** 域名
3. 左侧菜单点击 **DNS** → **记录**
4. 找到 **ai** 子域名的现有记录（A 记录），点击 **删除**

### 步骤 2：添加 CNAME 记录
1. 点击 **添加记录**
2. 类型选择 **CNAME**
3. 名称填写 `ai`
4. 目标填写 `ai-platform-15f.pages.dev`
5. 代理状态保持 **已代理**（橙色云朵）
6. 点击 **保存**

### 步骤 3：验证
等待 1-2 分钟后访问 https://ai.whatsappqf.online 即可看到系统

> 注意：Pages 项目已添加了自定义域名 ai.whatsappqf.online，只需完成 DNS CNAME 指向即可自动激活。

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 项目结构

```
ai-platform/
├── src/
│   ├── components/          # 公共组件
│   │   ├── layout/          # 布局组件（Sidebar, Header）
│   │   ├── chat/            # AI 对话悬浮窗
│   │   └── icons/           # SVG 图标系统
│   ├── contexts/            # React Context
│   │   └── ThemeContext.jsx  # 多主题系统
│   ├── i18n/                # 国际化
│   │   ├── index.jsx        # i18n 核心
│   │   └── locales/         # 18 国语言包
│   ├── modules/             # 功能模块
│   │   ├── image-gen/       # AI 生图
│   │   ├── seo/             # SEO 优化
│   │   ├── ad-copy/         # 广告文案
│   │   ├── compliance/      # 合规检测
│   │   ├── landing-page/    # 落地页生成
│   │   └── api-management/  # API 管理中心
│   ├── services/            # 服务层
│   │   └── aiService.js     # AI API 调用服务
│   ├── utils/               # 工具函数
│   │   ├── storage.js       # 本地缓存管理
│   │   ├── platformRules.js # 平台合规规则库
│   │   └── seoTemplates.js  # SEO 模板
│   ├── App.jsx              # 主应用
│   ├── main.jsx             # 入口文件
│   └── index.css            # 全局样式 + 主题系统
├── public/                  # 静态资源
├── vite.config.js           # Vite 配置
├── package.json             # 依赖配置
└── .gitignore               # Git 忽略规则
```

## API 配置说明

### 内置默认接口
- **DeepSeek**：系统已内置 DeepSeek 接口配置
- 请求地址：`https://api.deepseek.com/chat/completions`
- 模型：`deepseek-chat`
- API Key 需在系统「API 管理中心」中配置

### 添加其他 AI 接口
1. 进入系统「API 管理中心」模块
2. 点击「+ 添加接口」
3. 填写接口名称、API URL、API Key、模型名称
4. 可为每个功能模块独立绑定不同的 AI 模型
5. 支持多接口轮流调用和备用容错

### 兼容的 API 格式
系统兼容所有 OpenAI 格式的 API，包括但不限于：
- DeepSeek
- OpenAI (GPT-4, GPT-3.5)
- Claude (通过兼容层)
- 通义千问
- 文心一言
- 其他兼容 OpenAI 格式的接口

## 功能模块说明

### 1. AI 生图
- 文生图 / 图生图双模式
- AI 提示词优化
- 10 种固定比例模板
- 反向负面词、参数调节
- 历史记录本地缓存

### 2. SEO 优化
- 关键词研究与拓展
- TDK 自动生成
- 多语言 SEO 适配
- 平台专属优化策略

### 3. 广告文案
- 10 大平台模板
- 多语言一键生成
- A/B 测试版本
- 话术库管理

### 4. 合规检测
- 10 大平台规则库
- 实时文案检测
- 违规词高亮标注
- AI 修改建议

### 5. AI 落地页
- 4 种设计风格
- 完整 HTML 生成
- 实时预览 + 代码编辑
- AI 二次修改
- 多语言版本

### 6. API 管理中心
- 无限添加 AI 接口
- 功能独立绑定模型
- 连接测试
- 轮流调用 + 容错

## 多主题系统

系统内置 6 套主题：
- 🌙 深邃暗夜（默认暗色主题）
- ☀️ 极光白（亮色主题）
- 🌊 海洋蓝
- 🌸 樱花粉
- 🌿 翡翠绿
- 🔮 星空紫

## 多语言支持

内置 18 种语言：
中文简体、中文繁体、English、日本語、한국어、Español、Português、Français、Deutsch、Italiano、Русский、العربية、हिन्दी、ไทย、Tiếng Việt、Bahasa Indonesia、Bahasa Melayu、Türkçe

## GitHub 仓库

https://github.com/anniww/ai-cross-border-platform

## 技术栈

- **前端框架**：React 19 + Vite 8
- **样式**：Tailwind CSS 4 + CSS Variables 主题系统
- **部署**：Cloudflare Pages + Workers
- **存储**：LocalStorage 本地缓存
- **AI 接口**：兼容 OpenAI 格式的通用 API 调用层
