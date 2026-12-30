# 会话收件箱（Session inbox）

[![GitHub release](https://img.shields.io/github/v/release/MarvinHuang92/dsh-session-inbox?display_name=tag&sort=semver)](https://github.com/MarvinHuang92/dsh-session-inbox/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

DeepSeek Harness（DSH）插件：跨工作区集中显示**现在需要你关注**的会话——等你处理（待审批、计划待审、待回答）、正在运行，以及已经结束但还没读的会话。打开会话或标为已读后，条目会自动从列表中消失；已完成且已读的会话不会占用收件箱的位置。

- 包名：`@local/dsh-session-inbox`
- 版本：见 [package.json](package.json) 的 `version` 与 [GitHub Releases](https://github.com/MarvinHuang92/dsh-session-inbox/releases)
- 兼容范围：`engines.dsh: ^0.4.0-rc.2`（在 DSH 0.4.0-rc.2 上验证）
- 形态：DSH 本地 bundle，Host 半为空，界面逻辑都在 `client.js`
- 零第三方依赖、不发送网络请求、不调用模型

## 安装

1. 克隆或下载本仓库到本地目录。
2. 在 DSH 的 **插件** 页面使用“添加插件”（Add plugin）选择本仓库目录，并确认 bundle 已启用。
3. 也可以在 profile 中把它作为本地 bundle 安装：依赖写为 `link:<仓库绝对路径>`，并把 `@local/dsh-session-inbox` 加入 `dsh.profile.bundles`，然后运行 `dsh plugin --profile <profile> install`。具体界面和命令以当前 DSH 版本为准。

启用后，左侧栏会出现“会话收件箱”，设置页会出现同名分区。若移动了仓库目录，原 `link:` 依赖会悬空，需要重新把 profile 指向新路径并在插件页面启用；若页面没有更新，刷新页面或重新启用 bundle。

## 版本与发布

- 版本号以 [package.json](package.json) 的 `version` 为唯一来源，遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)：不兼容变更升 `major`，向后兼容的新功能升 `minor`，修复、文档和内部维护升 `patch`。
- 每个版本对应一个 Git tag（`vX.Y.Z`）、一个 [GitHub Release](https://github.com/MarvinHuang92/dsh-session-inbox/releases) 以及 [CHANGELOG.md](CHANGELOG.md) 中的对应小节。
- DSH 插件详情页直接读取 `package.json` 的 `version`；不需要另外维护 `version.txt` 作为主版本来源。
- 后续更新通过发布脚本自动升版本：运行 `npm run release -- patch`（或 `minor` / `major`）即可完成测试、版本号、CHANGELOG、提交、tag 和推送；推送 `v*` tag 后，GitHub Actions 会从 CHANGELOG 自动创建 Release。
- 也可以手动发布：更新 `package.json` 与 `CHANGELOG.md`，提交后创建并推送 `vX.Y.Z` tag。发布前请确保 tag 与 `package.json` 的 `version` 一致。

## 入口与弹出层

- **左侧栏顶部的“会话收件箱”**：点击后在原位展开**轻量弹出层**，不再直接跳页。弹出层从上到下显示“等你处理 → 正在运行 → 已完成未读”；某个分组没有内容时整组隐藏，三组都没有时显示“无”。点击弹层外的任意位置、按 `Esc` 或让键盘焦点离开弹层都会关闭；`Esc`/关闭按钮会把焦点还给入口；可用键盘 `Enter` 打开。弹层底部有“打开收件箱页”。
- **工作区标题行右侧的收件箱图标**：打开完整收件箱页，带同样的数字角标；侧栏滚动到工作区后仍可见。
- **会话页摘要入口**：有需要关注的会话时出现，显示非空分组的状态数量；点击打开完整收件箱页。位置由设置控制（见下）。
- **完整收件箱页**：右上角有 **返回当前会话** 按钮，回到进入收件箱前的主视图会话——即使那个会话是已读/空闲、因此不在收件箱里也会记得；没有可返回的会话时按钮隐藏。
- 收件箱页面内按“等你处理 → 正在运行 → 已完成未读”展示，分组与状态顺序与 DSH 左侧栏一致；空分组隐藏，全空显示“无”及说明。

## 会话页收件箱的位置

打开 **设置（`Ctrl+,`）→ 会话收件箱 → 会话界面收件箱的位置**：

- **顶部**：显示在会话标题栏右侧，与标题同一行，是紧凑的摘要入口（默认）。
- **底部**：显示在输入框上方。
- **不显示**：会话页不显示摘要入口；仍可从左侧栏（弹层）或工作区标题行图标打开收件箱。

修改后立即生效。该偏好保存在当前浏览器界面（`localStorage`，键名 `dsh-session-inbox.settings.v1`）中，刷新后保留，但不会跨浏览器/设备同步，也不进入 Host 配置；左侧栏入口和弹出层不受此设置影响。

> 默认放在“顶部”，即使出现待回答的提问卡、输入区被卡片接管，摘要入口也仍然可见。若手动切到“底部”，提问卡可能遮住摘要条，此时可看左侧角标/弹层，或切回“顶部”。

## 已读、未读与对齐

- 标为已读成功后，页面顶部显示“已把‘…’标为已读。”以及 **撤销** 按钮；撤销恢复为未读。成功后键盘焦点回到页面标题，失败时错误显示在对应行或撤销提示里，可重试。
- 收件箱的状态标签与右侧操作按钮垂直居中对齐；只要页面存在“标为已读”按钮，其他分组的标签也会预留同宽操作列，标签右缘对齐；没有任何此类按钮时，标签统一右对齐。
- 点击收件箱里的一行会打开该会话；DSH 在内容加载后会自动把它标为已读，该行随之下线。读状态与连接同一 DSH Host 的前端共享。
- 页面会等待会话列表、工作区列表和已读状态基线同步完成后再显示空态；同步超过 5 秒会显示“列表可能还不完整…也可刷新页面重试”，而不是误报“没有需要关注”。

## “等你处理”与回归测试

- “等你处理”直接读取 DSH 内置的 `pendingInteraction`：工具审批显示“待审批”，计划审阅显示“计划待审”，普通提问显示“待回答”；待回答/审批清除后，该行会回到正在运行或已完成状态。
- 已在真实会话中用 `ask_user_question` 触发并验证：收件箱页和弹出层都显示“等你处理 1”，左侧角标正确；回答后“等你处理”消失，当前会话恢复“正在运行”。
- 自动化测试：`node --test tests/verify.test.mjs`（或 `npm test`），覆盖槽位、双语文案、等待状态派生与清除、过滤、位置设置持久化、弹层状态、最近会话跟踪。
- 现场等待状态回归步骤见 [docs/TESTING.md](docs/TESTING.md)。

## 数据与隐私

- 收件箱直接使用 DSH 内置的 `Session status`、`Session workspaces` 数据，只显示普通顶层会话，不显示子智能体会话、侧会话、已归档会话和空白新会话。
- 未读提醒由 DSH 保存在当前 Host 进程内，**重启 DSH 后会重置**；本插件不额外保存数据。仅热重载本插件的界面部分不会清掉这些提醒。
- `pendingInteraction` 是客户端运行时投影；关闭提问卡、重连或重新加载可能使其不再显示。本插件目前只读取 `pendingInteraction`，没有额外合并可继续回答的持久化问题列表。
- 插件只负责展示、导航、切换已读/未读和显示位置设置，不会停止、归档或修改任何会话内容。
- 插件不发送网络请求、不调用模型，不上传会话标题或内容；唯一持久化的数据是放在当前浏览器 `localStorage` 中的位置偏好。
- 工作区标题行里的按钮由 DSH 的 `sidebar.workspaces.header.action` 位提供；展开搜索时宿主会暂时隐藏该行操作，清空搜索后恢复。
- 左侧入口的弹出层采用锚定在面板行的 `DocumentPortal` 弹层；入口点击由插件接管并维护 `aria-expanded`/`aria-controls`，完整页面仍可从弹层、标题行图标和摘要条打开。
- 这是为 DSH 编写的本地小插件，不是官方组件；DSH 更新后若侧栏 DOM 或事件模型变化，左侧弹层最可能需要适配。

## 已知限制

- 点“标为已读”后按钮文字会临时变为“正在处理…”，宽度短暂变化可能让该行标签瞬时错位；不影响功能。
- 全空 UI、只读/LiveShare、慢同步、失败/撤销失败、暗色主题、窄屏/触控、没有“标为已读”按钮时的纯右对齐布局未全部在真实环境验证；对应逻辑和样式已实现，数据侧由自动化测试覆盖。
- 详细设计与维护说明见 [HANDOFF.md](HANDOFF.md)；自动化与真实界面回归清单见 [docs/TESTING.md](docs/TESTING.md)。

## 开发与测试

无需安装依赖，使用当前 Node：

```powershell
node --test tests/verify.test.mjs
```

仓库的隐私、上传与格式约定见 [AGENTS.md](AGENTS.md)。向作者仓库提交代码前请先阅读并遵守该文件。

版本与发布流程见上文的“版本与发布”；后续更新请按其中的规则自动升版本。

## 许可证

[MIT](LICENSE) © 2026 MarvinHuang92
