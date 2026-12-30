# AGENTS.md — dsh-session-inbox 仓库约定

本文件适用于在本仓库中工作的人和 AI agent。本仓库是 **公开仓库**，提交前请先读完本文件。

## 1. 隐私与上传（公开仓库）

本仓库公开可读。作者已明确要求沿用其本机全局 `AGENTS.md` 的隐私与上传规则。提交到本仓库（含 commit、issue、PR、release 附件）的内容都应视为**全世界可见**。

### 允许提交

- 插件源码、测试，以及安装和运行所需的模板文件（例如 `*.example.*`）。
- 不包含个人信息的文档与示例；需要本机实际值时使用占位符，如 `<your-profile>`、`<absolute-path>`。
- 图标等原创或已获授权的静态资源。

### 禁止提交

- 本机绝对路径（如用户主目录、盘符路径、DSH profile 目录）、用户名、主机名、邮箱、聊天账号等可识别个人的信息。
- 密钥、令牌、密码、Cookie、凭据、私有配置，以及 `.env` 的实际值。
- 用户会话标题、对话原文或摘录、日志、历史库/数据库、证据、截图、录屏。
- 临时产物、缓存、虚拟环境、`node_modules`、构建输出和备份文件。
- 任何应由程序在首次运行时生成到被忽略位置的本机实际值。

### 提交前检查

```powershell
git status --short
git diff --cached --stat
git diff --cached --check
```

- 不要用 `git add -f` 或类似方式绕过 `.gitignore`。
- 提交前扫描本机路径、用户名、会话标题、凭据等敏感模式；不确定时先放到仓库外。
- 详细的验证记录、截图与含本机信息的交接材料保存在仓库之外的私有资料目录，不随仓库发布。
- 需要本机实际值的配置只提交模板；程序在首次运行时生成到被忽略的位置。

### 授权依据

- 仓库所有者明确指定本仓库为公开仓库，并要求沿用其全局 `AGENTS.md` 的隐私与上传规则。
- 如果未来要上传原本禁止的信息（例如脱敏后的真实截图），必须先在对话或 issue 中得到仓库所有者的明确授权，并同步更新本节。

## 2. 给非作者的提示

本文件中的隐私和行尾约定主要来自插件作者本机的全局 `AGENTS.md`，是作者的个人习惯。

- 如果你不是插件作者，只是获得了本仓库、且**不向作者仓库提交代码**，则不受这些约定的约束。
- 如果你的机器有自己的全局 `AGENTS.md`，允许你改写本文件的仓库约定，以避免不必要的依赖；但请保留适用的开源许可证声明。
- 向作者仓库提交 issue、PR、patch 或参与上游维护时，请遵循本文件的约定。

## 3. 代码与依赖

- 这是一个 DSH 本地 bundle：Host 半为空，界面逻辑都在 `client.js`。
- 保持零第三方依赖；不要 `require` Harness Client 包（如 primitives）；当前 UI 控件全部自绘。
- 不发送网络请求、不调用模型；只读取 DSH 前端已有的会话、工作区和状态数据，位置偏好只保存在浏览器 `localStorage`。
- 修改 UI 或状态派生后运行 `node --test tests/verify.test.mjs`；真实界面回归见 `docs/TESTING.md`。
- 不要为了让测试通过而放宽对隐私数据或宿主状态的过滤。

## 4. 行尾、编码与格式

- 用 `.gitattributes` 统一换行：文本文件为 LF；`.bat`/`.cmd`/`.ps1` 为 CRLF。
- 用 `.editorconfig` 统一 UTF-8、缩进和文件结尾；文本文件以单个换行结尾、不留多余空行。
- `.bat`/`.cmd` 使用纯 ASCII + CRLF；`.ps1` 如需中文，使用 UTF-8 带 BOM + CRLF。
- 二进制文件（图片、字体等）在 `.gitattributes` 中标记为 `binary`。
- 提交前 `git diff --cached --check` 应无告警。

## 5. 版本与发布

- 版本号以 `package.json` 的 `version` 为唯一来源，遵循 Semantic Versioning：不兼容变更升 `major`，向后兼容的新功能升 `minor`，修复、文档和内部维护升 `patch`。当前基线为 `0.1.0`，后续以 `package.json` 和最新 tag 为准。
- **后续任何进入主分支的更新都要自动升版本，不要留待用户提醒。** 升版本时同步更新 `package.json`、`CHANGELOG.md`，提交 `chore(release): vX.Y.Z`，创建带注释 tag `vX.Y.Z` 并推送。
- 推荐一次完成：`npm run release -- patch|minor|major`（`scripts/release.mjs`）。脚本会先运行测试，然后更新版本号、按上一个 tag 之后的 Conventional Commits 生成 CHANGELOG、提交、打 tag 并推送；它只允许在干净的 `main` 分支上运行。
- 推送 `v*` tag 后，`.github/workflows/release.yml` 会校验 tag 与 `package.json` 的 `version` 一致、运行测试，并从 `CHANGELOG.md` 的对应小节创建 GitHub Release。
- `CHANGELOG.md` 采用 Keep a Changelog 风格；release 脚本自动生成条目后，可在发布前手工润色。提交信息尽量使用 `feat:`、`fix:` 等 Conventional Commits 前缀，便于生成变更记录。
- 不要把 `version.txt`、`VERSION` 等重复版本文件作为主版本来源；如果外部工具确实需要纯文本版本，应由脚本从 `package.json` 生成到被忽略的位置。
- 发布前运行 `node scripts/release-notes.mjs vX.Y.Z` 可预检 tag 与 `package.json`、`CHANGELOG.md` 是否一致。
