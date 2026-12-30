# 维护与交接说明（HANDOFF）

更新时间：2026-12-31

当前状态：功能完成，已在 DSH 0.4.0-rc.2 上运行；仓库已公开，隐私与上传约定见 [AGENTS.md](AGENTS.md)。基线版本 `0.1.0`，后续版本以 `package.json`、最新 tag 与 [CHANGELOG.md](CHANGELOG.md) 为准。

> 这是面向仓库维护者的交接文档。用户使用说明见 [README.md](README.md)，回归步骤见 [docs/TESTING.md](docs/TESTING.md)。
>
> 含本机路径、个人会话标题和截图的详细验证记录保存在仓库之外的私有资料目录，不纳入版本控制。

## 1. 项目概览

- 包名 `@local/dsh-session-inbox`，版本 `0.1.0`，`private: true`；`engines.dsh: ^0.4.0-rc.2`。
- 形态：DSH **本地 bundle**（Host 半为空，全部界面在 Client 半的 `client.js`），没有第三方依赖、不发网络请求、不调用模型。
- 图标/文案：`locale/zh.json` = 会话收件箱；`locale/en.json` = Session inbox。
- 默认会话页摘要位置：**顶部**（设置里仍可选底部或不显示）。

## 2. 文件地图

| 文件 | 用途 |
|---|---|
| `client.js` | 全部 Host 可见逻辑：7 个槽位、收件箱页、弹出层、摘要条（顶部/底部）、位置设置、最近会话跟踪、样式、i18n 字典、测试 seam（仅 `DSH_INBOX_TEST=1`） |
| `index.js` | Host 半：空 `apply()`；不要再加逻辑，除非未来改为 Host 配置 |
| `package.json` | 包名/版本（唯一版本来源）/导出/`engines.dsh`/`files`/`scripts.test`/`scripts.release`/`dsh.client.inject`/MIT 许可证 |
| `cordis.patch.yml` | 插入 profile 行：`id: session-inbox`、`name: '@local/dsh-session-inbox'` |
| `locale/*.json` | 插件详情页标题与描述（不是 Client UI 文案；UI 文案在 `client.js` 的 ZH/EN） |
| `icon.svg` | 插件图标 |
| `README.md` | 面向用户的使用说明与限制 |
| `CHANGELOG.md` | 版本变更记录（Keep a Changelog 风格） |
| `docs/TESTING.md` | 自动化 + 真实界面 + “等你处理”现场回归清单 |
| `tests/verify.test.mjs` | 8 项零依赖测试（加载真实 `client.js` 的 mock 宿主） |
| `scripts/release.mjs` | 发布脚本：测试、升版本、生成 CHANGELOG、提交、打 tag、推送 |
| `scripts/release-notes.mjs` | 校验 tag 与版本并抽取 CHANGELOG 小节作为 Release 说明 |
| `.github/workflows/release.yml` | 推送 `v*` tag 后自动创建 GitHub Release |
| `AGENTS.md` | 公开仓库的隐私、上传、格式与版本发布约定 |
| `LICENSE` | MIT 许可证 |
| `HANDOFF.md` | 本文 |

## 3. 已交付功能

- **收件箱页**：等待 → 运行 → 未读三个分组；统计卡；空组隐藏；全空显示“无”；标为已读 + 撤销 + 焦点回标题；行内错误；慢同步提示；等待 `readingReady`；统一文案与对比度。
- **左侧栏入口**：原位展开轻量弹出层（等待 → 运行 → 未读，空组隐藏，全空显示“无”，底部“打开收件箱页”）；点外部、Esc、Tab 焦点离开都会关闭；Esc 还焦点；Enter 可打开；`aria-haspopup` / `aria-expanded` / `aria-controls`；条目点击直接打开会话。
- **工作区标题行**：常驻收件箱图标 + 数字角标。
- **会话页摘要**：顶部（标题栏右侧紧凑入口）/ 底部（输入框上方）/ 不显示，设置中修改立即生效并写入浏览器本地状态；默认顶部，避免提问卡遮挡底部摘要。
- **返回当前会话**：完整页右上角，记录进入前的任意主视图会话（包括已读/空闲、不在收件箱里的会话）；没有可返回会话时按钮隐藏。
- **对齐**：状态标签与“标为已读”按钮 28px 高、垂直居中；页面存在任何“标为已读”按钮时，所有行预留等宽操作列，标签右缘对齐；没有此类按钮时全部右对齐。
- **“等你处理”**：仅读取 `useSessionStatus` 的 `pendingInteraction`；`question` → 待回答、`approval` → 待审批、`plan-review` → 计划待审；清除后回到 Running/完成状态。已用真实 `ask_user_question` 现场验证。
- **常态回归**：`tests/verify.test.mjs` + `docs/TESTING.md`；包含等待状态现场回归步骤。

## 4. 注册的槽位（7 个）

`client.js` 的 `apply` 中通过 `ctx.slots.inject` 注册：

| 槽位 | 作用 |
|---|---|
| `main`（key `session-inbox`） | 完整收件箱页 |
| `sidebar.panellist` | 左侧栏“会话收件箱”图标；id `session-inbox`，order 20 |
| `sidebar.panellist.trailing` | 左侧行角标 + 弹出层宿主（DocumentPortal），order 20 |
| `sidebar.workspaces.header.action` | 工作区标题行收件箱图标（打开完整页），order 100 |
| `conversation.input.dock` | 会话页“底部”摘要条（输入框上方），order 30 |
| `conversation.session.header.actions` | 会话页“顶部”紧凑摘要入口，order 30 |
| `settings.section` | 设置 → 会话收件箱，order 70 |

`package.json` 的 `dsh.client.inject` 里加了 `@deepseek-ai/dsh-client-ui-settings`（供设置页排序）；其余保持原列表。**不要 require 任何 Harness Client 包**（例如 primitives）；当前 UI 控件全部自绘。

## 5. 关键实现决策与坑

1. **左侧入口的原位弹层**：DSH 没有官方“面板行展开子列表”的槽位；行按钮由宿主 `sidebar` 拥有。本插件在 `document` capture 阶段拦截该行（通过行内 `[data-dsh-inbox-trigger]` 标记 + `data-dsh-inbox-quick-ready` 判断宿主有 Portal），阻止默认 `selectPanel`，再切换弹层；给宿主按钮补 `aria-haspopup/expanded/controls`。弹层用标准 `useDocumentPortal` 挂到 body，并阻止 React Portal 事件冒泡回宿主行。
   - 完整页入口仍然保留：弹层“打开收件箱页”、工作区标题行图标、摘要条。
   - 若未来 DSH 修改侧栏 DOM/事件模型，这一处最可能需要适配；图标/摘要条/页面的入口不受影响。
2. **顶部位置只能做紧凑入口**：DSH 会话页没有“标题下方全宽摘要条”的官方 list 槽；官方可用位置是 `conversation.session.header.actions`（标题行内，溢出会裁剪）。`conversation.input.dock` 是输入卡上方；真正输入卡下方是 `conversation.composer.dock`，但本插件按使用习惯把“底部”解释为输入框上方。不要贸然改成 composer.dock。
3. **位置设置是浏览器本地状态**：使用 localStorage key `dsh-session-inbox.settings.v1`；官方第三方 Client 插件也这样做。没有 Host Config、不在 profile 配置同步；跨设备不同步。若将来要跨端同步，需要给 Host 加 volatile `Config` + 自建设置页（DSH 不会自动生成出 UI），工作量和风险更高。
4. **默认顶部**：底部模式下发现 `ask_user_question` 的提问卡会遮挡摘要条；复评后默认改为顶部。设置里仍可选底部/不显示。
5. **“等你处理”来源**：仅读取 `useSessionStatus` 的 `pendingInteraction`。`ask_user_question` 产生 `kind: 'question'` → 待回答；`approval` → 待审批；`plan-review` → 计划待审。它是 Client 运行时投影，关闭卡片/重连/重载可能消失；没有合并持久化的 `userQuestions`，超时后可继续回答的问题可能需要以后增强。`statusLabel` 目前也保留子串匹配。
6. **返回当前会话**：两层来源：
   - `ctx.uiSession.adapter.current` 订阅（有 `key` 时写入模块 store）；
   - `InboxBadge` 里用 `sessions.*.retainedBy.mainView > 0` 作后备。
   `lastConversationStore` 只在值有效时覆盖，不因进入收件箱变空就清除。`InboxPage` 的返回按钮只有当该会话仍在 `sessions.byId` 中才显示。
7. **已知小问题**：点“标为已读”后按钮文字临时变为“正在处理…”，宽度短暂变化可能让该行标签瞬时错位；非阻断，未固定宽度。
8. **未完全现场验证**：全空 UI、只读/LiveShare、慢同步、失败/撤销失败、暗色主题、窄屏/触控、无“标为已读”按钮时的纯右对齐布局。对应逻辑/样式已写，测试覆盖了数据侧。

## 6. 本地安装与迁移（维护者）

当前插件是本地 bundle，profile 通常用 `link:` 指向仓库目录，并在 `dsh.profile.bundles` 中列出包名。**只移动插件文件夹会让 `node_modules` 中的链接悬空，DSH 会报 unable to resolve / missing。**

移动仓库后按顺序恢复：

1. 确认仓库路径下文件齐全（`package.json`、`client.js`、`index.js`、`cordis.patch.yml`、`locale/`、`icon.svg`、`README.md`、`docs/`、`tests/`、`HANDOFF.md`）。
2. 把 profile 的 `@local/dsh-session-inbox` 依赖链接更新到新路径，并确保 `node_modules/@local/dsh-session-inbox` 链接有效。首选在 DSH 插件管理器里重新安装新路径（必要时先移除旧项）。
3. 若插件管理器的 pnpm 步骤因代理/registry 不可达失败：确认 profile 的依赖和 `dsh.profile.bundles` 已指向新路径，然后在能正常访问 registry 的终端里运行 `dsh plugin --profile <profile> install`，或直接修正 link 依赖后触发 recomposition。
4. 让客户端生效：文件变更通常由 Client HMR 加载；若槽位/注入列表变化，启用/重算 bundle（例如插件管理器中的启用操作），不要无故重启 DSH。
5. 运行 `node --test tests/verify.test.mjs`，并做一次真实 UI 冒烟（见 `docs/TESTING.md`）。
6. 核验顺序：插件列表显示已安装/已启用 → Host 行 `include:session-inbox` 存在 → Client 槽位 occupant 存在 → 页面实际入口可用。

## 7. 版本与发布

- 版本来源：`package.json` 的 `version`，当前基线 `0.1.0`；DSH 插件详情页也读取该字段。不要另外维护 `version.txt` 作为主版本。
- 版本规则：Semantic Versioning。不兼容变更升 `major`，向后兼容的新功能升 `minor`，修复、文档和内部维护升 `patch`。
- 一次发布包含：`package.json` 版本号、`CHANGELOG.md` 对应小节、提交 `chore(release): vX.Y.Z`、带注释 tag `vX.Y.Z`、推送 main 与 tag、GitHub Release。
- 自动发布流程：

  ```powershell
  npm run release -- patch   # 或 minor / major
  # 预演，不修改文件：
  npm run release -- patch --dry-run
  ```

  脚本会先运行测试，按上一个 tag 之后的 Conventional Commits 生成 CHANGELOG，更新版本号，提交并打 tag，然后推送。只允许在干净的 `main` 分支运行。
- 推送 `v*` tag 后，`.github/workflows/release.yml` 会在 GitHub Actions 中校验 tag 与 `package.json` 一致、运行测试，并用 `CHANGELOG.md` 中对应版本的小节创建 GitHub Release。
- 手动发布步骤：先更新 `package.json` 和 `CHANGELOG.md`，运行测试；再提交、`git tag -a vX.Y.Z -m "Release vX.Y.Z"`、`git push origin main`、`git push origin vX.Y.Z`。发布前可用 `node scripts/release-notes.mjs vX.Y.Z` 预检。
- README 顶部有 GitHub Release 与 MIT 徽章；GitHub 仓库页的 Releases、Tags 和 Release 页面都会展示版本。

## 8. 验证摘要

### 自动化

```powershell
node --test tests/verify.test.mjs
```

最近结果：**8/8 通过**。覆盖：

- 7 个槽位注册与顶部/底部 variant；
- 中英文 72 个键一致；
- `pendingInteraction` 的 waiting 优先级与三种官方 kind 标签；
- 清除待回答后回到 running；
- blank/subagent/side/archived/idle 过滤、全空数据；
- 位置设置默认 top、非法值回落、localStorage 持久化、重新加载读取；
- 弹层 store 开关/焦点归还；
- 最近会话跟踪（含已读会话）。

### 现场已完成（作者环境，DSH 0.4.0-rc.2）

- 弹出层：鼠标、Enter、UIA Expand 均打开；Tab 序为“关闭 → 条目 1 → 条目 2 → 打开收件箱页 → 离开”，离开自动关闭；Esc 关闭并还焦点；点击外部关闭；点击条目跳会话；点击“打开收件箱页”跳完整页。
- 对齐：运行组与未读组主行按钮等宽；标签/按钮高 28 CSS px；视觉验证通过。
- 返回按钮：从已读/空闲会话进入收件箱后，按钮显示该会话名并可返回。
- 位置设置：顶部、底部、不显示逐一验证；最终默认顶部。
- 等你处理：真实 `ask_user_question` 验证；收件箱页与弹层可见“等你处理 1”，角标正确；回答后等待清除。发现底部摘要会被提问卡遮挡，因此默认改为顶部。
- 已读/撤销：标已读 → 提示/撤销 → 恢复 → 再标已读；焦点回标题。

含截图与个人会话标题的详细记录保存在仓库之外的私有资料目录，不随仓库发布。

## 9. 后续建议

1. 合并持久化的 `userQuestions`（timed/continued），覆盖隐藏卡片后的等待问题；
2. 给“标为已读/正在处理…”操作列固定或最小宽度，消除瞬时错位；
3. 只在 Host Config 方案必要（跨设备同步位置）时再引入 volatile Config + 自建设置页；
4. 补齐暗色主题、窄屏/触控、只读/LiveShare、慢同步/失败的真实环境验证；
5. DSH 升级后优先检查：7 个槽位是否仍在、侧栏面板行的 DOM/事件是否变化、`pendingInteraction` 的字段是否变化。

## 10. 多插件仓库与 DSH 工作区组织

- 建议每个插件仓库作为独立 DSH 工作区（工作区根 = 仓库根），一个会话处理一个仓库的改动；同一仓库可以按任务开多个会话。
- 不推荐把多个插件仓库的父目录设为日常开发工作区：会让 `glob/grep`、`git status`、测试命令、`AGENTS.md` 继承、文件权限和上下文跨仓库，容易误改其他插件。
- 跨插件盘点或发布检查可另开一个只读总览工作区；实际写代码仍回到各自仓库。
