# 🤝 参与贡献

感谢你对 Vault Collection 的兴趣！无论是提 Issue、修 Bug 还是加新功能，都非常欢迎。

---

## 🛠️ 开发环境准备

### 1. Fork & Clone

```bash
git clone https://gitee.com/<你的用户名>/vault.git
cd vault
git remote add upstream https://gitee.com/lcrworld/vault.git
```

### 2. 安装依赖

```bash
npm install
```

> ⚠️ 项目依赖 `better-sqlite3` 和 `bcrypt` 两个原生模块，首次安装会编译 C++ 代码。请确保系统已安装 Python 3 和 C++ 编译器（Linux 装 `build-essential`，macOS 装 Xcode Command Line Tools）。

### 3. 启动开发服务器

```bash
npm run dev
```

前端运行在 `http://localhost:5173`，后端在 `http://localhost:3010`，Vite 会自动代理 API 请求。

### 4. 创建分支

```bash
git checkout -b feat/your-feature-name
```

分支命名约定：
- `feat/` — 新功能
- `fix/` — Bug 修复
- `chore/` — 构建 / 配置 / 杂项
- `docs/` — 文档

---

## 📝 代码规范

### TypeScript

- 项目使用 TypeScript 严格模式，提交前确保无类型错误：
  ```bash
  npm run check
  ```
- 公共函数和组件应有明确的类型标注，避免 `any`。

### ESLint

```bash
npm run lint
```

提交前确保无 lint 错误（warning 可接受，但尽量消除）。

### 代码风格

- 缩进：2 空格
- 引号：单引号
- 分号：有
- 组件使用函数式写法 + Hooks
- 样式统一使用 TailwindCSS，不写自定义 CSS（除非 `@font-face` 等必要场景）

---

## ✅ 提交前检查清单

- [ ] `npm run check` 无类型错误
- [ ] `npm run lint` 无错误
- [ ] `npm run build` 能正常构建
- [ ] 没有引入新的依赖（如必须，在 PR 中说明理由）
- [ ] 没有提交 `.env`、`data/` 等敏感文件
- [ ] 没有硬编码密钥、密码、域名等信息

---

## 💬 提交规范

Commit message 使用以下格式：

```
<type>: <简要描述>

<可选的详细说明>
```

常用 type：
| type | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `chore` | 构建 / 配置 / 依赖 |
| `docs` | 文档变更 |
| `refactor` | 重构（不改功能） |
| `style` | 格式调整（不改逻辑） |

示例：
```
feat: 支持藏品按分类筛选
fix: 修复移动端字体闪烁问题
chore: 移除未使用的字体文件
```

---

## 🚀 提交 Pull Request

1. 将你的分支推送到 Fork 仓库：
   ```bash
   git push origin feat/your-feature-name
   ```
2. 在 Gitee 上创建 PR，目标分支为 `main`。
3. PR 标题遵循 commit message 格式（如 `feat: 支持藏品按分类筛选`）。
4. 在 PR 描述中说明：
   - 做了什么改动
   - 为什么改（关联 Issue 的话加上 `#issue号`）
   - 如何测试

### PR Review 要点

- 改动是否聚焦——一个 PR 只做一件事
- 是否有测试覆盖（项目暂无自动化测试，请在描述中说明手动测试步骤）
- 是否有破坏性变更（如数据库结构变更、API 不兼容等）

---

## 🐛 提交 Issue

提交 Issue 时请包含：

1. **环境信息**：操作系统、Node.js 版本、浏览器
2. **复现步骤**：尽量给出可复现的操作序列
3. **预期行为** vs **实际行为**
4. **截图 / 日志**（如有）

---

## 📁 项目结构速览

```
api/          → Express 后端（路由 / 中间件 / 数据库）
src/          → React 前端（页面 / 组件 / 状态管理）
shared/       → 前后端共享类型
public/       → 静态资源（字体 / 图标）
```

详细说明见 [README.md](README.md) 的「目录结构」章节。

---

## 📜 行为准则

请保持友善和尊重。技术讨论对事不对人，不接受任何形式的人身攻击或歧视性言论。

---

再次感谢你的贡献！🌟
