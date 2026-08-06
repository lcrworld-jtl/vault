# 🏛️ Vault Collection

> 🌌 一个把私人藏品搬上数字陈列台的轻量级典藏网站 —— 像走进一座只为你而开的私人博物馆。

🟢 **在线站点**：<https://vault.lcrworld.xyz>

📦 **GitHub 仓库**：

[![Vault Collection](https://gitee.com/lcrworld/vault/widgets/widget_3.svg)](https://gitee.com/lcrworld/vault)

- **Gitee**：<https://gitee.com/lcrworld/vault>
- **GitHub**：<https://github.com/lcrworld-jtl/vault>

---

## ✨ 项目简介

Vault Collection 是一套面向个人收藏者的数字典藏系统。它把零散的藏品 —— 字画、古玩、影像、手记、引言 —— 以「磁贴画布」的形式自由排布在网页上，让每一件藏品都拥有自己的展位、自己的故事。

无论是想把家传的老物件数字化留存，还是希望为自己多年来攒下的兴趣藏品建一个可分享的数字展厅，Vault Collection 都希望成为那个安静、克制、又足够好用的工具。

🎯 **核心理念**：克制的视觉、自由的排版、完整的 SEO、可私有可公开。

---

## 🎨 功能特性

### 🖼️ 藏品管理
- **磁贴式自由排版** —— 基于 `react-grid-layout`，拖拽即可排版，桌面端是画布，移动端自动堆叠。
- **多类型藏品支持** —— 图片、视频、文本、引言，四种藏品类型覆盖大多数展示需求。
- **富文本编辑器** —— 基于 `TipTap`，所见即所得地撰写藏品故事。
- **自动保存** —— 编辑器 10 秒自动保存，离开页面时给出未保存提示，告别「写了半天忘记保存」的崩溃瞬间。

### 🎬 媒体体验
- **大图查看器（Lightbox）** —— 支持图片和视频全屏查看，沉浸式浏览藏品细节。
- **视频缩略图自动生成** —— 后端通过 `ffmpeg` 自动截取视频首帧作为预览图，列表页加载更快。
- **拖拽上传** —— 基于 `react-dropzone`，多文件批量上传。

### 🌐 SEO 与分享
- **服务端动态 meta 注入** —— 每个藏品页都有独立的标题、描述、Open Graph、Twitter Card。
- **结构化数据** —— 自动生成 `JSON-LD` 结构化数据，让搜索引擎理解藏品。
- **sitemap.xml + robots.txt** —— 自动生成站点地图，方便搜索引擎收录。
- **OG 分享卡片** —— 在微信、Telegram、Twitter 等平台分享时自动渲染预览图。

### 🎭 视觉与交互
- **入场双开门动画** —— 进入站点时双开门缓缓打开，手势跟随滚动淡出，仪式感拉满。
- **暗色模式** —— 支持明亮 / 暗黑双主题，自动跟随系统或手动切换。
- **中英双语** —— 一键切换中文 / English，藏品标题与描述均可双语录入。
- **响应式布局** —— 桌面端磁贴画布，平板与手机端自动堆叠为单列流。

---

## 🛠️ 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 🖥️ 前端 | React 18 + TypeScript + Vite | 现代化 SPA，热更新丝滑 |
| 🎨 样式 | TailwindCSS + Framer Motion | 原子化样式 + 声明式动画 |
| ✍️ 编辑器 | TipTap | 富文本编辑，扩展性极强 |
| 📐 布局 | react-grid-layout | 磁贴式自由排版 |
| 🗄️ 后端 | Express + TypeScript | 轻量级 Node 服务 |
| 💾 数据库 | better-sqlite3 | 嵌入式 SQLite，零运维 |
| 🔐 鉴权 | JWT + bcrypt | 无状态鉴权 + 密码哈希 |
| 🚀 部署 | 服务器 + Nginx + PM2 | 反向代理 + 进程守护，稳定可控 |

---

## 🚀 快速开始

### 📦 安装依赖

```bash
npm install
```

> 💡 项目使用 `better-sqlite3` 与 `bcrypt`，首次安装时会编译原生模块，请确保已安装 `node-gyp` 所需的构建工具（Python、C++ 编译器等）。

### 💻 开发模式

```bash
npm run dev
```

该命令会同时启动前端 Vite 开发服务器（默认 `http://localhost:5173`）和后端 Express 服务（默认 `http://localhost:3001`），前端会自动代理 API 请求到后端。

### 🏗️ 生产构建

```bash
npm run build   # 编译 TypeScript + 构建前端静态资源
npm start       # 以 production 模式启动服务
```

生产模式下，后端会托管前端构建产物，单端口（默认 `3000`）即可访问完整站点，通过设置 `PORT` 环境变量可自定义端口。

### 🚀 生产部署（服务器 + PM2）

项目推荐部署在自有服务器上，通过 Nginx 反向代理 + PM2 进程守护：

```bash
# 1. 构建
npm run build

# 2. 用 PM2 启动（先设置好环境变量）
PM2 启动命令示例：
PORT=3010 NODE_ENV=production JWT_SECRET=<你的密钥> \
  ADMIN_PASSWORD=<你的密码> SITE_ORIGIN=https://<你的域名> \
  pm2 start "npm start" --name vault-collection

# 3. 配置 Nginx 反向代理到本地端口
# 示例：location / { proxy_pass http://127.0.0.1:3010; }

# 4. 如需 HTTPS，用 Certbot 申请证书
```

> 🛡️ 生产环境请务必设置 `JWT_SECRET` 与 `ADMIN_PASSWORD`，并通过 Nginx 配置 HTTPS 证书。

---

## ⚙️ 环境变量

项目通过环境变量管理可配置项，**敏感字段在生产环境必须显式设置**。

| 变量 | 说明 | 默认值 | 必填 |
|------|------|--------|------|
| `PORT` | 服务端口 | 开发 `3001` / 生产 `3000` | 否 |
| `NODE_ENV` | 运行环境（`development` / `production`） | `development` | 否 |
| `JWT_SECRET` | JWT 签名密钥 | 开发环境有默认值 | 🔴 生产环境**必须设置** |
| `ADMIN_USERNAME` | 管理员登录账号 | `vault_admin` | 否 |
| `ADMIN_PASSWORD` | 管理员登录密码 | 无 | 🔴 **必须设置** |
| `SITE_ORIGIN` | 站点完整域名（用于 SEO / sitemap） | `http://localhost:3010` | 否 |

> 📁 数据目录固定为项目根目录下的 `data/`（SQLite 数据库与上传文件），不可通过环境变量修改。

> ⚠️ **安全提示**：生产环境务必为 `JWT_SECRET` 与 `ADMIN_PASSWORD` 设置高强度随机值，切勿使用默认值或弱口令。

---

## 📁 目录结构

```
vault-collection/
├── api/                       # 🔌 Express 后端
│   ├── routes/                #    API 路由（藏品、上传、设置等）
│   ├── middleware/            #    JWT 鉴权中间件
│   ├── db.ts                  #    SQLite 数据库初始化与迁移
│   ├── seo.ts                 #    SEO 模块（动态 meta / sitemap / robots）
│   ├── app.ts                 #    Express 应用配置与路由注册
│   └── server.ts              #    标准服务入口
├── src/                       # 🖼️ React 前端
│   ├── components/            #    通用组件（Lightbox、TileCanvas 等）
│   ├── pages/                 #    页面（Home、CollectionDetail、admin）
│   ├── hooks/                 #    自定义 Hooks
│   ├── lib/                   #    API 客户端 & 工具函数
│   └── store/                 #    Zustand 状态管理
├── shared/                    # 🤝 前后端共享类型定义
├── public/                    # 🌐 静态资源（字体、图标）
├── vite.config.ts             # ⚡ Vite 配置
└── tailwind.config.js         # 🎨 TailwindCSS 配置
```

---

## 🌍 在线站点

🟢 **示例站点**：<https://vault.lcrworld.xyz>

欢迎前往体验完整功能。如果你也部署了自己的 Vault Collection，欢迎在 Issue 中分享链接，让更多人看到你的收藏 🌟。

---

## 📜 许可证

本项目采用 [**MIT License**](LICENSE) 开源。

这意味着你可以自由使用、复制、修改、合并、发布、分发、再授权甚至商业使用本项目，**唯一的要求是在所有副本或重要部分中保留版权声明与许可声明**。MIT 是目前最宽松、最流行的开源协议之一，对使用者几乎零限制 🔗。

```
MIT License

Copyright (c) 2026 lcrworld
```

完整许可证文本请见 [LICENSE](LICENSE) 文件。

---

## 🙋 关于作者

**lcrworld** —— 一个喜欢收藏、也喜欢写代码的人。

- 🌐 个人站点：<https://vault.lcrworld.xyz>
- 📦 项目仓库：[Gitee](https://gitee.com/lcrworld/vault) · [GitHub](https://github.com/lcrworld-jtl/vault)

如果这个项目对你有帮助，欢迎 ⭐ Star 支持，也欢迎提 Issue 或 PR 一起完善它 🤝。
