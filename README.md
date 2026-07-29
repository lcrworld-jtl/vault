# Vault Collection

个人数字典藏网站 — 私人藏品的数字陈列馆。

## 技术栈

- **前端**: React 18 + TypeScript + Vite + TailwindCSS
- **后端**: Express + TypeScript + better-sqlite3
- **动画**: Framer Motion
- **编辑器**: TipTap（富文本）
- **布局**: react-grid-layout（磁贴式自由排版）

## 功能特性

- 馆藏创建与管理：磁贴式自由排版，支持图片、视频、文本、引言
- 开门动画：入场双开门动画，手势跟随滚动淡出
- 大图查看器：Lightbox 支持图片和视频全屏查看
- 自动保存：编辑器 10 秒自动保存，离开提示
- 视频缩略图：ffmpeg 自动生成预览图
- SEO：服务端动态 meta 注入 + sitemap.xml + robots.txt + Open Graph
- 双语：中文 / 英文切换
- 暗色模式：支持
- 响应式：桌面端磁贴画布，移动端自适应堆叠

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 生产构建
npm run build
npm start
```

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | 服务端口 | `3010` |
| `NODE_ENV` | 运行环境 | `development` |
| `JWT_SECRET` | JWT 签名密钥 | 开发环境有默认值，生产环境**必须设置** |
| `ADMIN_USERNAME` | 管理员账号 | `vault_admin` |
| `ADMIN_PASSWORD` | 管理员密码 | **必须设置** |
| `SITE_ORIGIN` | 站点域名 | `http://localhost:3010` |
| `DATA_DIR` | 数据目录 | `./data` |

## 目录结构

```
├── api/                  # Express 后端
│   ├── routes/           # API 路由
│   ├── middleware/       # JWT 鉴权中间件
│   ├── db.ts             # SQLite 数据库初始化
│   ├── seo.ts            # SEO 模块（动态 meta 注入）
│   └── server.ts         # 服务入口
├── src/                  # React 前端
│   ├── components/       # 通用组件
│   ├── pages/            # 页面
│   ├── lib/              # API 客户端 & 工具函数
│   └── store/            # Zustand 状态管理
└── shared/               # 前后端共享类型
```

## 许可证

本项目采用 [GNU General Public License v3.0](LICENSE)。

Copyright (C) 2025 井天乐 / Jing Tianle