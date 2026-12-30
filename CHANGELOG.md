# Changelog

本项目的所有重要变更都记录在此文件。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.1.0] - 2026-12-31

### Added

- 首个公开版本：完整收件箱页，包含“等你处理 → 正在运行 → 已完成未读”分组、数字角标、标为已读与撤销。
- 左侧栏原位弹出层、工作区标题行入口，以及会话页顶部/底部摘要入口。
- “会话界面收件箱的位置”设置（顶部 / 底部 / 不显示，默认顶部）。
- 完整页“返回当前会话”按钮，可回到进入收件箱前的主视图会话。
- “等你处理”状态读取 DSH 的 `pendingInteraction`，支持待回答、待审批、计划待审。
- 8 项零依赖自动化测试、真实界面回归清单、MIT 许可证和公开仓库隐私约定。
