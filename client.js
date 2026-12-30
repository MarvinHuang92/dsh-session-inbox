/** Cross-workspace Session inbox: a focused panel, sidebar entry, badge, and composer dock. */
window.__ModuleLoader__.load({
  id: '@local/dsh-session-inbox',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useId, useMemo, useRef, useState } = React;
    const NS = 'session.inbox';
    const PANEL_ID = 'session-inbox';

    const ZH = {
      'panel.label': '会话收件箱',
      'page.title': '会话收件箱',
      'page.subtitle': '等你处理、正在运行、已完成但未读的会话会集中在这里；打开或标为已读后自动移出。',
      'page.loading': '正在读取会话状态…',
      'page.loadSlow': '会话状态同步比预期慢，列表可能还不完整；连接恢复后会自动更新，也可刷新页面重试。',
      'page.emptyTitle': '无',
      'page.emptyBody': '现在没有需要你关注的会话。有会话等你处理、正在运行，或完成但尚未读取时，会自动出现在这里。',
      'quick.title': '会话收件箱',
      'quick.close': '关闭会话收件箱',
      'quick.openPage': '打开收件箱页',
      'quick.emptyBody': '现在没有需要你关注的会话。',
      'quick.loadSlow': '会话状态同步较慢，列表可能不完整。',
      'back.label': '返回当前会话',
      'back.aria': '返回当前会话：{title}',
      'back.title': '返回当前会话：{title}',
      'settings.nav': '会话收件箱',
      'settings.title': '会话收件箱',
      'settings.description': '控制会话页里摘要入口的显示位置；左侧栏入口和弹出清单不受影响。',
      'settings.position.label': '会话界面收件箱的位置',
      'settings.position.hint': '修改后立即生效。',
      'settings.position.top': '顶部',
      'settings.position.topHint': '显示在会话标题栏右侧，与标题同一行（默认）。',
      'settings.position.bottom': '底部',
      'settings.position.bottomHint': '显示在输入框上方。',
      'settings.position.hidden': '不显示',
      'settings.position.hiddenHint': '不在会话页显示摘要入口；仍可从左侧栏或弹出清单打开收件箱。',
      'settings.note': '该设置保存在当前浏览器界面中，不会修改会话内容。',
      'summary.running': '正在运行',
      'summary.waiting': '等你处理',
      'summary.unread': '已完成未读',
      'summary.attention': '{n} 个会话需要关注',
      'summary.none': '目前没有需要关注的会话',
      'group.running': '正在运行',
      'group.waiting': '等你处理',
      'group.unread': '已完成未读',
      'group.running.hint': '仍在执行，尚未结束',
      'group.waiting.hint': '正在等你回答、审批或确认',
      'group.unread.hint': '已经结束，但还没有被读取',
      'status.running': '正在运行',
      'status.unread': '未读',
      'status.unreadDone': '已完成未读',
      'status.failedUnread': '运行出错未读',
      'status.approval': '待审批',
      'status.planReview': '计划待审',
      'status.question': '待回答',
      'status.pending': '等你处理',
      'action.markRead': '标为已读',
      'action.marking': '正在处理…',
      'action.markReadAria': '将“{title}”标为已读',
      'action.undo': '撤销',
      'action.undoing': '正在撤销…',
      'action.undoAria': '撤销：把“{title}”恢复为未读',
      'workspace.unknown': '未归组',
      'row.openAria': '打开会话“{title}”，{status}，{workspace}，{time}',
      'time.justNow': '刚刚',
      'time.minutes': '{n} 分钟前',
      'time.hours': '{n} 小时前',
      'time.days': '{n} 天前',
      'error.markRead': '未能标为已读，请稍后重试。',
      'error.undoRead': '未能恢复为未读，请重试。',
      'notice.markedRead': '已把“{title}”标为已读。',
      'stats.label': '需要关注的会话数量',
      'list.separator': '、',
      'badge.suffix': ' 个需要关注',
      'header.openTitle': '会话收件箱',
      'header.openAria': '打开会话收件箱：{summary}',
      'dock.title': '会话收件箱',
      'dock.running': '正在运行 {n}',
      'dock.waiting': '等你处理 {n}',
      'dock.unread': '已完成未读 {n}',
      'dock.open': '查看',
      'footer.note': '未读提醒由 DSH 在当前运行期间维护，重启 DSH 后会按已读重置。收件箱只显示需要你关注的会话。',
    };

    const EN = {
      'panel.label': 'Session inbox',
      'page.title': 'Session inbox',
      'page.subtitle': 'Sessions waiting for you, running, or finished unread appear here. Open or mark one read to clear it.',
      'page.loading': 'Reading session status…',
      'page.loadSlow': 'Session status is taking longer than expected. The list may be incomplete and will update when the connection recovers, or refresh the page to try again.',
      'page.emptyTitle': 'None',
      'page.emptyBody': 'Nothing needs your attention right now. Sessions appear here while they wait for you, run, or finish unread.',
      'quick.title': 'Session inbox',
      'quick.close': 'Close the Session inbox',
      'quick.openPage': 'Open inbox page',
      'quick.emptyBody': 'Nothing needs your attention right now.',
      'quick.loadSlow': 'Session status is taking longer than expected; this list may be incomplete.',
      'back.label': 'Back to current session',
      'back.aria': 'Back to current session: {title}',
      'back.title': 'Back to current session: {title}',
      'settings.nav': 'Session inbox',
      'settings.title': 'Session inbox',
      'settings.description': 'Controls where the summary entry appears on session pages. The sidebar entry and pop-up list are unaffected.',
      'settings.position.label': 'Inbox position on session pages',
      'settings.position.hint': 'Changes apply immediately.',
      'settings.position.top': 'Top',
      'settings.position.topHint': 'Shown in the session title row beside the title (default).',
      'settings.position.bottom': 'Bottom',
      'settings.position.bottomHint': 'Shown above the composer.',
      'settings.position.hidden': 'Hidden',
      'settings.position.hiddenHint': 'Hide the session summary entry; the sidebar entry and pop-up still open the inbox.',
      'settings.note': 'This preference is saved in this browser UI and does not change session content.',
      'summary.running': 'Running',
      'summary.waiting': 'Waiting for you',
      'summary.unread': 'Finished unread',
      'summary.attention': '{n} sessions need attention',
      'summary.none': 'Nothing needs attention',
      'group.running': 'Running',
      'group.waiting': 'Waiting for you',
      'group.unread': 'Finished unread',
      'group.running.hint': 'Still executing, not finished yet',
      'group.waiting.hint': 'Waiting for your answer, approval, or review',
      'group.unread.hint': 'Finished, but not read yet',
      'status.running': 'Running',
      'status.unread': 'Unread',
      'status.unreadDone': 'Finished unread',
      'status.failedUnread': 'Failed unread',
      'status.approval': 'Awaiting approval',
      'status.planReview': 'Plan review',
      'status.question': 'Awaiting answer',
      'status.pending': 'Waiting for you',
      'action.markRead': 'Mark as read',
      'action.marking': 'Marking…',
      'action.markReadAria': 'Mark “{title}” as read',
      'action.undo': 'Undo',
      'action.undoing': 'Undoing…',
      'action.undoAria': 'Undo: mark “{title}” unread again',
      'workspace.unknown': 'Ungrouped',
      'row.openAria': 'Open session “{title}”, {status}, {workspace}, {time}',
      'time.justNow': 'just now',
      'time.minutes': '{n}m ago',
      'time.hours': '{n}h ago',
      'time.days': '{n}d ago',
      'error.markRead': 'Could not mark this session as read. Try again.',
      'error.undoRead': 'Could not restore this session as unread. Try again.',
      'notice.markedRead': 'Marked “{title}” as read.',
      'stats.label': 'Sessions needing attention',
      'list.separator': ', ',
      'badge.suffix': ' need attention',
      'header.openTitle': 'Session inbox',
      'header.openAria': 'Open Session inbox: {summary}',
      'dock.title': 'Session inbox',
      'dock.running': 'Running {n}',
      'dock.waiting': 'Waiting for you {n}',
      'dock.unread': 'Finished unread {n}',
      'dock.open': 'Open',
      'footer.note': 'Unread reminders live in this DSH host run and reset when DSH restarts. The inbox only shows sessions that need your attention.',
    };

    const CSS = `
.dsh-inbox-page {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 14px;
  line-height: 1.6;
  scrollbar-gutter: stable;
}
.dsh-inbox-content {
  max-width: calc(960px + 2 * clamp(24px, 4vw, 48px));
  margin: 0 auto;
  padding: 28px clamp(24px, 4vw, 48px) 48px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 100%;
}
html[data-platform='darwin'] .dsh-inbox-content {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
@media (max-width: 767px) {
  .dsh-inbox-content { padding-inline: 20px; }
}
.dsh-inbox-heading { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.dsh-inbox-title { margin: 0; font-size: 20px; line-height: 28px; font-weight: 500; letter-spacing: 0; }
.dsh-inbox-title:focus { outline: none; }
.dsh-inbox-subtitle { margin: 6px 0 0; max-width: 720px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-inbox-back { appearance: none; flex: none; display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 11px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; white-space: nowrap; cursor: pointer; }
.dsh-inbox-back:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); border-color: var(--dsw-alias-border-l2); }
.dsh-inbox-live { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
.dsh-inbox-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.dsh-inbox-notice { display: flex; flex-wrap: wrap; align-items: center; gap: 7px 12px; margin: 0 0 16px; padding: 9px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, transparent); border-left: 3px solid var(--dsw-alias-state-success-primary); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; }
.dsh-inbox-notice-text { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.dsh-inbox-notice-action { appearance: none; flex: none; height: 28px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 20px; white-space: nowrap; cursor: pointer; }
.dsh-inbox-notice-action:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent)); }
.dsh-inbox-notice-action:disabled { opacity: 0.55; cursor: default; }
.dsh-inbox-notice-error { flex: 1 0 100%; padding: 2px 0 2px 8px; border-left: 2px solid var(--dsw-alias-state-error-primary); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; }
.dsh-inbox-slow { display: flex; align-items: flex-start; gap: 8px; margin: 0 0 16px; padding: 9px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 32%, transparent); border-left: 3px solid var(--dsw-alias-state-warn-primary); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; }
.dsh-inbox-slow-mark { flex: none; width: 8px; height: 8px; margin-top: 6px; border-radius: 50%; background: var(--dsw-alias-state-warn-primary); }
.dsh-inbox-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0 0 28px; }
.dsh-inbox-stat { display: flex; align-items: center; gap: 9px; min-width: 0; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.dsh-inbox-stat.is-zero { color: var(--dsw-alias-label-secondary); }
.dsh-inbox-stat-name { flex: 1; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsh-inbox-stat-count { flex: none; color: var(--dsw-alias-label-primary); font-size: 24px; line-height: 28px; font-weight: 500; font-variant-numeric: tabular-nums; }
.dsh-inbox-stat.is-zero .dsh-inbox-stat-count { color: var(--dsw-alias-label-secondary); }
.dsh-inbox-group { margin-top: 26px; }
.dsh-inbox-group:first-of-type { margin-top: 0; }
.dsh-inbox-group-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 7px; margin: 0 2px 10px; }
.dsh-inbox-group-title { margin: 0; font-size: 14px; line-height: 22px; font-weight: 600; }
.dsh-inbox-group-count { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; font-variant-numeric: tabular-nums; }
.dsh-inbox-group-hint { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-inbox-list { list-style: none; margin: 0; padding: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); overflow: hidden; }
.dsh-inbox-row { display: flex; flex-wrap: wrap; align-items: stretch; min-width: 0; }
.dsh-inbox-row + .dsh-inbox-row { border-top: 1px solid var(--dsw-alias-border-l1); }
.dsh-inbox-row-main { appearance: none; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; flex: 1; min-width: 0; display: flex; align-items: flex-start; gap: 11px; padding: 12px 10px 12px 14px; cursor: pointer; border-radius: 8px; }
.dsh-inbox-row-main:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); }
.dsh-inbox-row-main:focus-visible, .dsh-inbox-read:focus-visible, .dsh-inbox-notice-action:focus-visible, .dsh-inbox-dock:focus-visible, .dsh-inbox-header-action:focus-visible, .dsh-inbox-back:focus-visible, .dsh-inbox-qv-close:focus-visible, .dsh-inbox-qv-item:focus-visible, .dsh-inbox-qv-openpage:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary)); outline-offset: -2px; }
.dsh-inbox-row-state { flex: none; width: 16px; height: 22px; display: inline-flex; align-items: center; justify-content: center; }
.dsh-inbox-row-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dsh-inbox-row-title { display: -webkit-box; min-width: 0; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; font-weight: 500; overflow: hidden; overflow-wrap: anywhere; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.dsh-inbox-row-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-inbox-workspace { max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-inbox-meta-sep { color: var(--dsw-alias-state-idle-primary); }
.dsh-inbox-time { white-space: nowrap; font-variant-numeric: tabular-nums; }
.dsh-inbox-chip { flex: none; display: inline-flex; align-items: center; align-self: center; height: 28px; padding: 0 10px; margin-top: 0; border: 1px solid transparent; border-radius: 999px; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 26px; font-weight: 500; white-space: nowrap; }
.dsh-inbox-chip--running { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent); }
.dsh-inbox-chip--warning { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 11%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent); }
.dsh-inbox-chip--done { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 26%, transparent); }
.dsh-inbox-chip--error { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 26%, transparent); }
.dsh-inbox-read { appearance: none; flex: none; align-self: center; box-sizing: border-box; height: 28px; margin: 0 12px 0 0; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 20px; white-space: nowrap; cursor: pointer; }
.dsh-inbox-read:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); border-color: var(--dsw-alias-border-l2); }
.dsh-inbox-read:disabled { opacity: 0.55; cursor: default; }
.dsh-inbox-read-ghost { visibility: hidden; pointer-events: none; }
.dsh-inbox-row-error { flex: 1 0 100%; box-sizing: border-box; margin: 0 12px 10px 42px; padding: 7px 10px; border-left: 3px solid var(--dsw-alias-state-error-primary); border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 18px; }
.dsh-inbox-dot { width: 9px; height: 9px; flex: none; display: inline-block; border-radius: 50%; }
.dsh-inbox-dot--done { background: var(--dsw-alias-state-success-primary); }
.dsh-inbox-dot--warning { background: var(--dsw-alias-state-warn-primary); }
.dsh-inbox-dot--error { background: var(--dsw-alias-state-error-primary); }
.dsh-inbox-spinner { width: 14px; height: 14px; flex: none; display: inline-block; box-sizing: border-box; border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); border-top-color: var(--dsw-alias-brand-primary); border-radius: 50%; animation: dsh-inbox-spin 1.1s linear infinite; }
@keyframes dsh-inbox-spin { to { transform: rotate(360deg); } }
.dsh-inbox-loading { min-height: 320px; display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.dsh-inbox-loading .dsh-inbox-spinner { margin-top: 0; }
.dsh-inbox-empty { min-height: 360px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 48px 20px; text-align: center; }
.dsh-inbox-empty-mark { display: flex; align-items: center; justify-content: center; width: 58px; height: 58px; margin-bottom: 6px; border-radius: 18px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }
.dsh-inbox-empty-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 16px; line-height: 24px; font-weight: 500; }
.dsh-inbox-empty-body { margin: 0; max-width: 380px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-inbox-note { margin: 28px 2px 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-inbox-dock-wrap { display: flex; justify-content: center; padding: 0 0 6px; }
.dsh-inbox-dock { appearance: none; display: flex; align-items: center; gap: 9px; box-sizing: border-box; max-width: 100%; min-height: 34px; margin: 0; padding: 5px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 20px; text-align: left; cursor: pointer; }
.dsh-inbox-dock:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.dsh-inbox-dock-icon { flex: none; display: inline-flex; align-items: center; justify-content: center; color: var(--dsw-alias-brand-primary); }
.dsh-inbox-dock-title { flex: none; font-weight: 500; white-space: nowrap; }
.dsh-inbox-dock-stats { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; min-width: 0; color: var(--dsw-alias-label-secondary); }
.dsh-inbox-dock-stat { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.dsh-inbox-dock-stat .dsh-inbox-spinner { width: 11px; height: 11px; border-width: 1.5px; }
.dsh-inbox-dock-stat .dsh-inbox-dot { width: 7px; height: 7px; }
.dsh-inbox-dock-go { flex: none; display: inline-flex; align-items: center; gap: 1px; margin-left: auto; color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.dsh-inbox-dock:hover .dsh-inbox-dock-go { color: var(--dsw-alias-label-primary); }
.dsh-inbox-badge { color: var(--dsw-alias-brand-primary); font-weight: 600; font-variant-numeric: tabular-nums; }
.dsh-inbox-trigger { display: inline-flex; align-items: center; justify-content: center; }
.dsh-inbox-top-wrap { display: flex; align-items: center; min-width: 0; max-width: 100%; }
.dsh-inbox-dock--top { min-height: 28px; padding: 3px 8px; border-radius: 8px; background: transparent; gap: 6px; }
.dsh-inbox-dock--top .dsh-inbox-dock-title { display: none; }
.dsh-inbox-dock--top .dsh-inbox-dock-go { margin-left: 0; }
.dsh-inbox-dock--top:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); border-color: var(--dsw-alias-border-l2); }
.dsh-inbox-header-action { position: relative; }
.dsh-inbox-header-action.dsh-inbox-header-action { color: var(--dsw-alias-brand-primary); }
.dsh-inbox-header-count { position: absolute; top: 0; right: 0; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-width: 14px; height: 14px; padding: 0 3px; border: 1px solid var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base)); border-radius: 999px; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); font-size: 9px; line-height: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
.dsh-inbox-quickview { position: fixed; z-index: 1000; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); box-shadow: 0 10px 30px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent), 0 2px 6px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); font-size: 13px; line-height: 1.5; }
.dsh-inbox-quickview:focus { outline: none; }
.dsh-inbox-qv-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 8px 6px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsh-inbox-qv-heading { display: flex; align-items: center; gap: 7px; min-width: 0; }
.dsh-inbox-qv-icon { flex: none; display: inline-flex; align-items: center; color: var(--dsw-alias-brand-primary); }
.dsh-inbox-qv-title { margin: 0; font-size: 13px; line-height: 20px; font-weight: 600; white-space: nowrap; }
.dsh-inbox-qv-count { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-base); font-size: 11px; line-height: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
.dsh-inbox-qv-close { appearance: none; flex: none; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 18px; line-height: 24px; cursor: pointer; }
.dsh-inbox-qv-close:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); color: var(--dsw-alias-label-primary); }
.dsh-inbox-qv-body { min-height: 0; overflow-y: auto; padding: 4px 8px 6px; }
.dsh-inbox-qv-group { margin: 2px 0 6px; }
.dsh-inbox-qv-group-head { display: flex; align-items: baseline; gap: 6px; padding: 4px 5px 5px; }
.dsh-inbox-qv-group-title { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; font-weight: 600; }
.dsh-inbox-qv-group-count { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; font-variant-numeric: tabular-nums; }
.dsh-inbox-qv-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.dsh-inbox-qv-item { appearance: none; display: flex; align-items: flex-start; gap: 8px; width: 100%; box-sizing: border-box; padding: 7px 6px; border: 0; border-radius: 8px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.dsh-inbox-qv-item:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); }
.dsh-inbox-qv-mark { flex: none; width: 16px; height: 20px; display: inline-flex; align-items: center; justify-content: center; }
.dsh-inbox-qv-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.dsh-inbox-qv-item-title { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 20px; font-weight: 500; }
.dsh-inbox-qv-item-meta { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
.dsh-inbox-qv-go { flex: none; align-self: center; display: inline-flex; color: var(--dsw-alias-label-secondary); }
.dsh-inbox-qv-empty { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 22px 16px 24px; text-align: center; }
.dsh-inbox-qv-empty-title { color: var(--dsw-alias-label-primary); font-size: 20px; line-height: 26px; font-weight: 600; }
.dsh-inbox-qv-empty-body { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-inbox-qv-status { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 22px 16px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dsh-inbox-qv-slow { margin: 3px 5px 5px; padding: 7px 9px; border-left: 3px solid var(--dsw-alias-state-warn-primary); border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent); color: var(--dsw-alias-label-primary); font-size: 11px; line-height: 17px; }
.dsh-inbox-qv-foot { flex: none; display: flex; justify-content: flex-end; padding: 7px 8px 8px; border-top: 1px solid var(--dsw-alias-border-l1); }
.dsh-inbox-qv-openpage { appearance: none; display: inline-flex; align-items: center; gap: 2px; padding: 5px 8px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-brand-primary); font: inherit; font-size: 12px; line-height: 18px; font-weight: 500; cursor: pointer; }
.dsh-inbox-qv-openpage:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); }
.dsh-inbox-settings { width: 100%; max-width: 760px; padding: 4px 0; box-sizing: border-box; color: var(--dsw-alias-label-primary); }
.dsh-inbox-settings-title { margin: 8px 0 6px; font-size: 20px; line-height: 28px; font-weight: 600; }
.dsh-inbox-settings-desc { margin: 0 0 20px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-inbox-settings-card { padding: 16px 16px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
.dsh-inbox-settings-fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.dsh-inbox-settings-label { padding: 0; font-size: 14px; line-height: 22px; font-weight: 500; }
.dsh-inbox-settings-hint { margin: 2px 0 12px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-inbox-settings-options { display: flex; flex-direction: column; gap: 2px; }
.dsh-inbox-settings-option { display: flex; align-items: flex-start; gap: 9px; padding: 8px; border-radius: 8px; cursor: pointer; }
.dsh-inbox-settings-option:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent)); }
.dsh-inbox-settings-option input { flex: none; width: 16px; height: 16px; margin: 3px 0 0; accent-color: var(--dsw-alias-brand-primary); }
.dsh-inbox-settings-option-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.dsh-inbox-settings-option-label { font-size: 13px; line-height: 20px; font-weight: 500; }
.dsh-inbox-settings-option-hint { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-inbox-settings-note { margin: 12px 2px 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
@media (prefers-reduced-motion: reduce) {
  .dsh-inbox-spinner { animation: none; }
}
@media (max-width: 640px) {
  .dsh-inbox-stats { gap: 6px; margin-bottom: 22px; }
  .dsh-inbox-stat { display: grid; grid-template-columns: auto 1fr; grid-template-areas: "mark count" "name name"; align-items: center; gap: 4px 6px; padding: 9px 10px; }
  .dsh-inbox-stat > .dsh-inbox-dot, .dsh-inbox-stat > .dsh-inbox-spinner { grid-area: mark; }
  .dsh-inbox-stat-name { grid-area: name; white-space: normal; overflow: visible; font-size: 12px; line-height: 18px; }
  .dsh-inbox-stat-count { grid-area: count; justify-self: end; font-size: 20px; line-height: 24px; }
  .dsh-inbox-group-hint { display: none; }
  .dsh-inbox-row-main { min-width: calc(100% - 0px); }
  .dsh-inbox-read { margin: 0 12px 10px 42px; }
  .dsh-inbox-read-ghost { display: none; }
  .dsh-inbox-dock { flex-wrap: wrap; border-radius: 12px; }
  .dsh-inbox-dock-go { margin-left: 0; }
}
@media (pointer: coarse) {
  .dsh-inbox-read, .dsh-inbox-notice-action, .dsh-inbox-back { height: 44px; padding-inline: 14px; }
  .dsh-inbox-row-main { padding-top: 14px; padding-bottom: 14px; }
  .dsh-inbox-dock:not(.dsh-inbox-dock--top) { min-height: 44px; padding-block: 9px; }
  .dsh-inbox-qv-close { width: 44px; height: 44px; font-size: 20px; }
  .dsh-inbox-qv-openpage { min-height: 44px; padding-inline: 12px; }
  .dsh-inbox-qv-item { padding-top: 10px; padding-bottom: 10px; }
  .dsh-inbox-qv-foot { padding: 4px 4px 6px; }
}
    `;

    function fallbackWorkspaceTitle(cwd) {
      if (typeof cwd !== 'string' || cwd.length === 0) return '';
      const parts = cwd.replace(/[\\/]+$/u, '').split(/[\\/]/u).filter(Boolean);
      return parts.length > 0 ? parts[parts.length - 1] : '';
    }

    function deriveInbox(sessions, workspaces, statuses) {
      const groups = { running: [], waiting: [], unread: [] };
      const ids = sessions && Array.isArray(sessions.ids) ? sessions.ids : [];
      const byId = sessions && sessions.byId ? sessions.byId : {};
      const archived = new Set(workspaces && Array.isArray(workspaces.archivedSessionIds) ? workspaces.archivedSessionIds : []);
      const workspaceBySession = new Map();
      const workspaceItems = workspaces && Array.isArray(workspaces.items) ? workspaces.items : [];
      for (const workspace of workspaceItems) {
        for (const sessionId of (workspace.sessionIds || [])) workspaceBySession.set(sessionId, workspace);
      }
      for (const id of ids) {
        const summary = byId[id];
        if (!summary || summary.blank) continue;
        if (summary.origin === 'subagent' || summary.origin === 'side') continue;
        if (archived.has(id)) continue;
        const status = statuses && typeof statuses.get === 'function' ? statuses.get(id) : undefined;
        const running = status ? status.running === true : summary.running === true;
        const pending = status && status.pendingInteraction ? status.pendingInteraction : undefined;
        const unread = !!(status && status.completionUnread === true);
        if (!pending && !running && !unread) continue;
        const kind = pending ? 'waiting' : running ? 'running' : 'unread';
        const workspace = workspaceBySession.get(id);
        const workspaceTitle = (workspace && workspace.title) || fallbackWorkspaceTitle(summary.cwd) || '';
        groups[kind].push({
          id,
          kind,
          title: summary.displayTitle || summary.title || id,
          workspace: workspaceTitle,
          updatedAt: Number.isFinite(summary.updatedAt) ? summary.updatedAt : 0,
          pendingKind: pending ? pending.kind : undefined,
          failed: kind === 'unread' && status && status.completionFailed === true,
        });
      }
      for (const kind of Object.keys(groups)) {
        groups[kind].sort((a, b) => (b.updatedAt - a.updatedAt) || a.title.localeCompare(b.title));
      }
      const counts = {
        running: groups.running.length,
        waiting: groups.waiting.length,
        unread: groups.unread.length,
        total: groups.running.length + groups.waiting.length + groups.unread.length,
      };
      return { groups, counts };
    }

    function statusLabel(item, t) {
      if (item.kind === 'running') return t('status.running');
      if (item.kind === 'waiting') {
        const kind = String(item.pendingKind || '').toLowerCase();
        if (kind.includes('approval')) return t('status.approval');
        if (kind.includes('plan')) return t('status.planReview');
        if (kind.includes('question')) return t('status.question');
        return t('status.pending');
      }
      return item.failed ? t('status.failedUnread') : t('status.unreadDone');
    }

    function chipTone(item) {
      if (item.kind === 'running') return 'running';
      if (item.kind === 'waiting') return 'warning';
      return item.failed ? 'error' : 'done';
    }

    function formatRelative(timestamp, now, t) {
      if (!Number.isFinite(timestamp) || timestamp <= 0) return '';
      const seconds = Math.max(0, Math.floor((now - timestamp) / 1000));
      if (seconds < 60) return t('time.justNow');
      if (seconds < 3600) return t('time.minutes', { n: Math.floor(seconds / 60) });
      if (seconds < 86400) return t('time.hours', { n: Math.floor(seconds / 3600) });
      return t('time.days', { n: Math.floor(seconds / 86400) });
    }

    function useNow(intervalMs) {
      const [now, setNow] = useState(() => Date.now());
      useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), intervalMs || 30000);
        return () => window.clearInterval(timer);
      }, [intervalMs]);
      return now;
    }

    function useObservableValue(observable, fallback) {
      const read = () => {
        if (!observable || typeof observable.getSnapshot !== 'function') return fallback;
        try {
          const value = observable.getSnapshot();
          return value === undefined ? fallback : value;
        } catch (_error) {
          return fallback;
        }
      };
      const [value, setValue] = useState(read);
      useEffect(() => {
        if (!observable || typeof observable.subscribe !== 'function') return undefined;
        const sync = () => setValue(read());
        sync();
        const unsubscribe = observable.subscribe(sync);
        return typeof unsubscribe === 'function' ? unsubscribe : undefined;
      }, [observable]);
      return value;
    }

    function useSlowFlag(flag, delayMs) {
      const [slow, setSlow] = useState(false);
      useEffect(() => {
        if (!flag) {
          setSlow(false);
          return undefined;
        }
        const timer = window.setTimeout(() => setSlow(true), delayMs || 5000);
        return () => window.clearTimeout(timer);
      }, [flag, delayMs]);
      return slow;
    }

    function createSnapshotStore(initial) {
      let value = initial;
      const listeners = new Set();
      return {
        getSnapshot: () => value,
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        set(next) {
          if (Object.is(value, next)) return;
          value = next;
          for (const listener of [...listeners]) listener();
        },
      };
    }

    const SETTINGS_KEY = 'dsh-session-inbox.settings.v1';
    const QUICK_VIEW_ID = 'dsh-inbox-quickview';
    const DEFAULT_DOCK_POSITION = 'top';
    const DOCK_POSITIONS = ['top', 'bottom', 'hidden'];

    function normalizeDockPosition(value) {
      return DOCK_POSITIONS.includes(value) ? value : DEFAULT_DOCK_POSITION;
    }

    function readStoredDockPosition() {
      try {
        const storage = typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
        if (!storage) return DEFAULT_DOCK_POSITION;
        const raw = storage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_DOCK_POSITION;
        const parsed = JSON.parse(raw);
        return normalizeDockPosition(parsed && parsed.dockPosition);
      } catch (_error) {
        return DEFAULT_DOCK_POSITION;
      }
    }

    const settingsStore = createSnapshotStore({ dockPosition: readStoredDockPosition() });
    const quickViewStore = createSnapshotStore({ open: false, anchor: null });
    const lastConversationStore = createSnapshotStore(undefined);

    function setDockPosition(value) {
      const next = normalizeDockPosition(value);
      const current = settingsStore.getSnapshot();
      if (current.dockPosition === next) return next;
      const snapshot = { ...current, dockPosition: next };
      settingsStore.set(snapshot);
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(snapshot));
        }
      } catch (_error) {
        // The in-memory preference still applies for this run.
      }
      return next;
    }

    function openQuickView(anchor) {
      quickViewStore.set({ open: true, anchor });
    }

    function closeQuickView() {
      if (quickViewStore.getSnapshot().open) quickViewStore.set({ open: false, anchor: null });
    }

    function toggleQuickView(anchor) {
      const current = quickViewStore.getSnapshot();
      if (current.open && current.anchor === anchor) {
        closeQuickView();
        if (anchor && typeof anchor.focus === 'function') anchor.focus({ preventScroll: true });
      } else {
        openQuickView(anchor);
      }
    }

    function findMainViewSession(sessions) {
      const ids = sessions && Array.isArray(sessions.ids) ? sessions.ids : [];
      const byId = sessions && sessions.byId ? sessions.byId : {};
      for (const id of ids) {
        const summary = byId[id];
        if (!summary) continue;
        if (summary.origin === 'subagent' || summary.origin === 'side') continue;
        if (summary.retainedBy && Number(summary.retainedBy.mainView) > 0) return id;
      }
      return undefined;
    }

    function readAnchorBox(anchor) {
      if (!anchor || typeof anchor.getBoundingClientRect !== 'function') return null;
      const rect = anchor.getBoundingClientRect();
      return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
    }

    function withoutKey(map, key) {
      if (!Object.prototype.hasOwnProperty.call(map, key)) return map;
      const next = { ...map };
      delete next[key];
      return next;
    }

    function countsSummary(counts, t) {
      const parts = [];
      for (const kind of ['waiting', 'running', 'unread']) {
        if (counts[kind] > 0) parts.push(t('summary.' + kind) + ' ' + counts[kind]);
      }
      return parts.length > 0 ? parts.join(t('list.separator')) : t('summary.none');
    }

    function InboxGlyph({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
        focusable: 'false', style: { display: 'block' },
      },
      h('path', { d: 'M4.5 5.75h15l1.5 6.5v5.25c0 .83-.67 1.5-1.5 1.5h-15c-.83 0-1.5-.67-1.5-1.5V12.25l1.5-6.5Z' }),
      h('path', { d: 'M3 12.5h4.3l1.45 2.25h6.5l1.45-2.25H21' }));
    }

    function ChevronGlyph({ size = 13 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
        focusable: 'false', style: { display: 'block' },
      }, h('path', { d: 'm6 3.5 4.5 4.5L6 12.5' }));
    }

    function BackGlyph({ size = 14 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
        focusable: 'false', style: { display: 'block' },
      }, h('path', { d: 'M9.5 3.5 5 8l4.5 4.5M5 8h7' }));
    }

    function StateMark({ kind, failed = false }) {
      if (kind === 'running') return h('span', { className: 'dsh-inbox-spinner', 'aria-hidden': 'true' });
      const tone = kind === 'waiting' ? 'warning' : failed ? 'error' : 'done';
      return h('span', { className: 'dsh-inbox-dot dsh-inbox-dot--' + tone, 'aria-hidden': 'true' });
    }

    function InboxHeaderAction(props) {
      const { useSessions, useWorkspaces, useSessionStatus, openInbox, fallbackT } = props;
      const t = props.t || fallbackT || ((key) => key);
      const sessions = useSessions((state) => state);
      const workspaces = useWorkspaces((state) => state);
      const statuses = useSessionStatus((state) => state);
      const model = useMemo(() => deriveInbox(sessions, workspaces, statuses), [sessions, workspaces, statuses]);
      const summary = countsSummary(model.counts, t);
      const count = model.counts.total;
      return h('button', {
        type: 'button', className: 'dsh-inbox-header-action', onClick: openInbox,
        'aria-label': t('header.openAria', { summary }), title: t('header.openTitle'),
      },
      h(InboxGlyph, { size: 16 }),
      count > 0 && h('span', { className: 'dsh-inbox-header-count', 'aria-hidden': 'true' },
        count > 99 ? '99+' : String(count)));
    }

    function InboxQuickView(props) {
      const { quick, model, now, loading, slow, Portal, openInbox, openSession, t } = props;
      const panelRef = useRef(null);
      const [anchorBox, setAnchorBox] = useState(() => readAnchorBox(quick.anchor));

      useEffect(() => {
        const anchor = quick.anchor;
        if (!anchor || typeof anchor.getBoundingClientRect !== 'function') {
          setAnchorBox(null);
          return undefined;
        }
        const update = () => {
          const next = readAnchorBox(anchor);
          if (!next) return;
          setAnchorBox((current) => (
            current
              && current.left === next.left && current.top === next.top
              && current.right === next.right && current.bottom === next.bottom
              ? current
              : next
          ));
        };
        update();
        window.addEventListener('resize', update);
        window.addEventListener('scroll', update, true);
        return () => {
          window.removeEventListener('resize', update);
          window.removeEventListener('scroll', update, true);
        };
      }, [quick.anchor]);

      useEffect(() => {
        const panel = panelRef.current;
        if (panel && typeof panel.focus === 'function') panel.focus({ preventScroll: true });
      }, [quick.anchor]);

      useEffect(() => {
        const anchor = quick.anchor;
        const onPointerDown = (event) => {
          const target = event.target;
          if (!target || typeof target.nodeType !== 'number') return;
          if (panelRef.current && panelRef.current.contains(target)) return;
          if (anchor && typeof anchor.contains === 'function' && anchor.contains(target)) return;
          closeQuickView();
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || event.defaultPrevented) return;
          event.preventDefault();
          event.stopPropagation();
          closeQuickView();
          if (anchor && typeof anchor.focus === 'function') anchor.focus({ preventScroll: true });
        };
        const onFocusIn = (event) => {
          const target = event.target;
          if (!target || typeof target.nodeType !== 'number') return;
          if (panelRef.current && panelRef.current.contains(target)) return;
          if (anchor && typeof anchor.contains === 'function' && anchor.contains(target)) return;
          closeQuickView();
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('focusin', onFocusIn, true);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('focusin', onFocusIn, true);
        };
      }, [quick.anchor]);

      if (!anchorBox) return null;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const width = Math.min(336, Math.max(240, viewportWidth - 16));
      const left = Math.max(8, Math.min(anchorBox.left, viewportWidth - width - 8));
      const top = Math.min(anchorBox.bottom + 6, Math.max(8, viewportHeight - 180));
      const maxHeight = Math.max(140, viewportHeight - top - 12);
      const style = { left: left + 'px', top: top + 'px', width: width + 'px', maxHeight: maxHeight + 'px' };

      const openPage = () => {
        closeQuickView();
        openInbox();
      };
      const openItem = (item) => {
        closeQuickView();
        openSession(item.id);
      };
      const closeAndFocus = () => {
        const anchor = quick.anchor;
        closeQuickView();
        if (anchor && typeof anchor.focus === 'function') anchor.focus({ preventScroll: true });
      };

      const groupNodes = [];
      for (const kind of ['waiting', 'running', 'unread']) {
        const items = model.groups[kind];
        if (!items || items.length === 0) continue;
        const headingId = 'dsh-inbox-qv-group-' + kind;
        groupNodes.push(h('section', { key: kind, className: 'dsh-inbox-qv-group', 'aria-labelledby': headingId },
          h('div', { className: 'dsh-inbox-qv-group-head' },
            h('h3', { id: headingId, className: 'dsh-inbox-qv-group-title' }, t('group.' + kind)),
            h('span', { className: 'dsh-inbox-qv-group-count' }, String(items.length))),
          h('ul', { className: 'dsh-inbox-qv-list' },
            items.map((item) => {
              const status = statusLabel(item, t);
              const workspace = item.workspace || t('workspace.unknown');
              const time = formatRelative(item.updatedAt, now, t);
              const meta = [status, workspace].filter(Boolean).join(' · ');
              return h('li', { key: item.id },
                h('button', {
                  type: 'button', className: 'dsh-inbox-qv-item', onClick: () => openItem(item),
                  'aria-label': t('row.openAria', {
                    title: item.title, status, workspace, time: time || '',
                  }),
                  title: item.title,
                },
                h('span', { className: 'dsh-inbox-qv-mark' },
                  h(StateMark, { kind: item.kind, failed: item.failed })),
                h('span', { className: 'dsh-inbox-qv-text' },
                  h('span', { className: 'dsh-inbox-qv-item-title' }, item.title),
                  h('span', { className: 'dsh-inbox-qv-item-meta' }, meta)),
                h('span', { className: 'dsh-inbox-qv-go' }, h(ChevronGlyph, { size: 12 }))));
            }))));
      }

      let body;
      if (model.counts.total === 0) {
        if (loading && !slow) {
          body = h('div', { className: 'dsh-inbox-qv-status', role: 'status' },
            h('span', { className: 'dsh-inbox-spinner', 'aria-hidden': 'true' }),
            h('span', {}, t('page.loading')));
        } else if (loading) {
          body = h('div', { className: 'dsh-inbox-qv-slow', role: 'status' }, t('quick.loadSlow'));
        } else {
          body = h('div', { className: 'dsh-inbox-qv-empty' },
            h('span', { className: 'dsh-inbox-qv-empty-title' }, t('page.emptyTitle')),
            h('p', { className: 'dsh-inbox-qv-empty-body' }, t('quick.emptyBody')));
        }
      } else {
        body = h(React.Fragment, null,
          slow && h('div', { className: 'dsh-inbox-qv-slow', role: 'status' }, t('quick.loadSlow')),
          groupNodes);
      }

      return h(Portal, null,
        h('div', {
          ref: panelRef, id: QUICK_VIEW_ID, className: 'dsh-inbox-quickview',
          role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'dsh-inbox-quickview-title',
          tabIndex: -1, style, onClick: (event) => event.stopPropagation(),
        },
        h('div', { className: 'dsh-inbox-qv-head' },
          h('div', { className: 'dsh-inbox-qv-heading' },
            h('span', { className: 'dsh-inbox-qv-icon' }, h(InboxGlyph, { size: 16 })),
            h('h2', { id: 'dsh-inbox-quickview-title', className: 'dsh-inbox-qv-title' }, t('quick.title')),
            model.counts.total > 0 && h('span', { className: 'dsh-inbox-qv-count' }, String(model.counts.total))),
          h('button', {
            type: 'button', className: 'dsh-inbox-qv-close', onClick: closeAndFocus,
            'aria-label': t('quick.close'), title: t('quick.close'),
          }, h('span', { 'aria-hidden': 'true' }, '×'))),
        h('div', { className: 'dsh-inbox-qv-body' }, body),
        h('div', { className: 'dsh-inbox-qv-foot' },
          h('button', {
            type: 'button', className: 'dsh-inbox-qv-openpage', onClick: openPage,
          }, h('span', {}, t('quick.openPage')), h('span', { className: 'dsh-inbox-qv-go' }, h(ChevronGlyph, { size: 12 }))))));
    }

    function InboxBadge(props) {
      const {
        useSessions, useWorkspaces, useSessionStatus, useDocumentPortal,
        openInbox, openSession, readingReady, fallbackT,
      } = props;
      const t = props.t || fallbackT || ((key) => key);
      const sessions = useSessions((state) => state);
      const workspaces = useWorkspaces((state) => state);
      const statuses = useSessionStatus((state) => state);
      const now = useNow(30000);
      const readingReadyValue = useObservableValue(readingReady, true);
      const quick = useObservableValue(quickViewStore, quickViewStore.getSnapshot());
      const markerRef = useRef(null);
      const model = useMemo(() => deriveInbox(sessions, workspaces, statuses), [sessions, workspaces, statuses]);
      const loading = !sessions || sessions.phase !== 'ready'
        || !workspaces || (workspaces.phase !== 'ready' && workspaces.state !== 'error')
        || !readingReadyValue;
      const slow = useSlowFlag(quick.open && loading, 5000);
      const usePortal = typeof useDocumentPortal === 'function' ? useDocumentPortal : null;
      const Portal = usePortal ? usePortal() : null;
      const hasPortal = !!Portal;

      useEffect(() => {
        const current = findMainViewSession(sessions);
        if (current) lastConversationStore.set(current);
      }, [sessions]);

      useEffect(() => {
        const marker = markerRef.current;
        const button = marker && typeof marker.closest === 'function' ? marker.closest('button') : null;
        if (!button) return undefined;
        if (hasPortal) {
          button.setAttribute('data-dsh-inbox-quick-ready', 'true');
          button.setAttribute('aria-haspopup', 'dialog');
          button.setAttribute('aria-expanded', quick.open ? 'true' : 'false');
          if (quick.open) button.setAttribute('aria-controls', QUICK_VIEW_ID);
          else button.removeAttribute('aria-controls');
        } else {
          button.removeAttribute('data-dsh-inbox-quick-ready');
          button.removeAttribute('aria-haspopup');
          button.removeAttribute('aria-expanded');
          button.removeAttribute('aria-controls');
        }
        return () => {
          button.removeAttribute('data-dsh-inbox-quick-ready');
          button.removeAttribute('aria-haspopup');
          button.removeAttribute('aria-expanded');
          button.removeAttribute('aria-controls');
        };
      }, [quick.open, hasPortal]);

      const count = model.counts.total;
      return h(React.Fragment, null,
        h('span', {
          ref: markerRef, className: 'dsh-inbox-trigger', 'data-dsh-inbox-trigger': 'true',
        },
        count > 0 && h('span', { className: 'dsh-inbox-badge' },
          String(count),
          h('span', { className: 'dsh-inbox-sr-only' }, t('badge.suffix')))),
        quick.open && hasPortal && h(InboxQuickView, {
          quick, model, now, loading, slow, Portal, openInbox, openSession, t,
        }));
    }

    function InboxDock(props) {
      const { useSessions, useWorkspaces, useSessionStatus, openInbox, fallbackT, variant = 'bottom' } = props;
      const t = props.t || fallbackT || ((key) => key);
      const sessions = useSessions((state) => state);
      const workspaces = useWorkspaces((state) => state);
      const statuses = useSessionStatus((state) => state);
      const model = useMemo(() => deriveInbox(sessions, workspaces, statuses), [sessions, workspaces, statuses]);
      const position = useObservableValue(settingsStore, settingsStore.getSnapshot()).dockPosition;
      if (position !== variant || model.counts.total === 0) return null;
      const parts = [];
      for (const kind of ['waiting', 'running', 'unread']) {
        if (model.counts[kind] > 0) parts.push({ kind, text: t('dock.' + kind, { n: model.counts[kind] }) });
      }
      const top = variant === 'top';
      return h('div', { className: top ? 'dsh-inbox-top-wrap' : 'dsh-inbox-dock-wrap' },
        h('button', {
          type: 'button', className: 'dsh-inbox-dock' + (top ? ' dsh-inbox-dock--top' : ''), onClick: openInbox,
          'aria-label': t('header.openAria', { summary: parts.map((part) => part.text).join(t('list.separator')) }),
          title: t('dock.title'),
        },
        h('span', { className: 'dsh-inbox-dock-icon' }, h(InboxGlyph, { size: 16 })),
        h('span', { className: 'dsh-inbox-dock-title' }, t('dock.title')),
        h('span', { className: 'dsh-inbox-dock-stats' },
          parts.map((part) => h('span', { key: part.kind, className: 'dsh-inbox-dock-stat' },
            h(StateMark, { kind: part.kind }),
            h('span', {}, part.text)))),
        h('span', { className: 'dsh-inbox-dock-go' },
          h('span', {}, t('dock.open')),
          h(ChevronGlyph, { size: 12 }))));
    }

    function InboxRow(props) {
      const { item, now, t, marking, error, hasReadAction, onOpen, onMarkRead } = props;
      const status = statusLabel(item, t);
      const workspace = item.workspace || t('workspace.unknown');
      const time = formatRelative(item.updatedAt, now, t);
      const busy = !!marking[item.id];
      const hasTime = Number.isFinite(item.updatedAt) && item.updatedAt > 0;
      const openLabel = t('row.openAria', { title: item.title, status, workspace, time: time || '' });
      const errorId = error ? 'dsh-inbox-row-error-' + String(item.id).replace(/[^a-zA-Z0-9_-]/gu, '-') : undefined;
      const readAction = item.kind === 'unread'
        ? h('button', {
          type: 'button', className: 'dsh-inbox-read', disabled: busy,
          onClick: () => onMarkRead(item),
          'aria-label': t('action.markReadAria', { title: item.title }),
          'aria-describedby': errorId,
        }, busy ? t('action.marking') : t('action.markRead'))
        : hasReadAction && h('span', {
          className: 'dsh-inbox-read dsh-inbox-read-ghost', 'aria-hidden': 'true',
        }, t('action.markRead'));
      return h('li', { className: 'dsh-inbox-row' },
        h('button', {
          type: 'button', className: 'dsh-inbox-row-main', onClick: () => onOpen(item.id),
          'aria-label': openLabel, 'aria-describedby': errorId, title: item.title,
        },
        h('span', { className: 'dsh-inbox-row-state' },
          h(StateMark, { kind: item.kind, failed: item.failed })),
        h('span', { className: 'dsh-inbox-row-text' },
          h('span', { className: 'dsh-inbox-row-title' }, item.title),
          h('span', { className: 'dsh-inbox-row-meta' },
            h('span', { className: 'dsh-inbox-workspace' }, workspace),
            hasTime && h('span', { className: 'dsh-inbox-meta-sep', 'aria-hidden': 'true' }, '·'),
            hasTime && h('time', {
              className: 'dsh-inbox-time', dateTime: new Date(item.updatedAt).toISOString(),
              title: new Date(item.updatedAt).toLocaleString(),
            }, time))),
        h('span', { className: 'dsh-inbox-chip dsh-inbox-chip--' + chipTone(item) }, status)),
        readAction,
        error && h('div', { id: errorId, className: 'dsh-inbox-row-error', role: 'alert' }, error));
    }

    function InboxGroup(props) {
      const { kind, items, now, t, marking, rowErrors, hasReadAction, onOpen, onMarkRead } = props;
      if (items.length === 0) return null;
      const titleId = 'dsh-inbox-group-' + kind;
      return h('section', { className: 'dsh-inbox-group', 'aria-labelledby': titleId },
        h('div', { className: 'dsh-inbox-group-head' },
          h('h2', { id: titleId, className: 'dsh-inbox-group-title' }, t('group.' + kind)),
          h('span', { className: 'dsh-inbox-group-count' }, String(items.length)),
          h('span', { className: 'dsh-inbox-group-hint' }, t('group.' + kind + '.hint'))),
        h('ul', { className: 'dsh-inbox-list' },
          items.map((item) => h(InboxRow, {
            key: item.id, item, now, t, marking, error: rowErrors[item.id], hasReadAction, onOpen, onMarkRead,
          }))));
    }

    function InboxPage(props) {
      const {
        useSessions, useWorkspaces, useSessionStatus, openSession, markRead, markUnread, readingReady, fallbackT,
      } = props;
      const t = props.t || fallbackT || ((key) => key);
      const sessions = useSessions((state) => state);
      const workspaces = useWorkspaces((state) => state);
      const statuses = useSessionStatus((state) => state);
      const now = useNow(30000);
      const readingReadyValue = useObservableValue(readingReady, true);
      const lastConversationId = useObservableValue(lastConversationStore, lastConversationStore.getSnapshot());
      const [marking, setMarking] = useState({});
      const [rowErrors, setRowErrors] = useState({});
      const [lastRead, setLastRead] = useState(null);
      const [undoing, setUndoing] = useState(false);
      const [undoError, setUndoError] = useState(null);
      const [focusTick, setFocusTick] = useState(0);
      const titleRef = useRef(null);
      const model = useMemo(() => deriveInbox(sessions, workspaces, statuses), [sessions, workspaces, statuses]);
      const loading = !sessions || sessions.phase !== 'ready'
        || !workspaces || (workspaces.phase !== 'ready' && workspaces.state !== 'error')
        || !readingReadyValue;
      const slow = useSlowFlag(loading, 5000);

      useEffect(() => {
        if (focusTick === 0) return;
        const title = titleRef.current;
        if (title) title.focus({ preventScroll: true });
      }, [focusTick]);

      const handleOpen = (sessionId) => {
        setRowErrors((current) => withoutKey(current, sessionId));
        setLastRead(null);
        setUndoError(null);
        openSession(sessionId);
      };

      const handleMarkRead = async (item) => {
        const sessionId = item.id;
        if (marking[sessionId]) return;
        setLastRead(null);
        setUndoError(null);
        setRowErrors((current) => withoutKey(current, sessionId));
        setMarking((current) => ({ ...current, [sessionId]: true }));
        try {
          await markRead(sessionId);
          setLastRead({ id: sessionId, title: item.title });
          setFocusTick((tick) => tick + 1);
        } catch (_error) {
          setRowErrors((current) => ({ ...current, [sessionId]: t('error.markRead') }));
        } finally {
          setMarking((current) => withoutKey(current, sessionId));
        }
      };

      const handleUndo = async () => {
        if (!lastRead || undoing) return;
        const target = lastRead;
        setUndoing(true);
        setUndoError(null);
        setRowErrors((current) => withoutKey(current, target.id));
        try {
          await markUnread(target.id);
          setLastRead((current) => (current && current.id === target.id ? null : current));
          setFocusTick((tick) => tick + 1);
        } catch (_error) {
          setUndoError(t('error.undoRead'));
        } finally {
          setUndoing(false);
        }
      };

      const stats = [
        { kind: 'waiting', count: model.counts.waiting, label: t('summary.waiting') },
        { kind: 'running', count: model.counts.running, label: t('summary.running') },
        { kind: 'unread', count: model.counts.unread, label: t('summary.unread') },
      ];
      const hasReadAction = model.counts.unread > 0;
      const backSession = lastConversationId && sessions && sessions.byId
        ? sessions.byId[lastConversationId]
        : undefined;
      const backTitle = backSession ? (backSession.displayTitle || backSession.title || lastConversationId) : '';
      const backButton = backSession && h('button', {
        type: 'button', className: 'dsh-inbox-back',
        onClick: () => handleOpen(lastConversationId),
        title: t('back.title', { title: backTitle }),
        'aria-label': t('back.aria', { title: backTitle }),
      }, h(BackGlyph, { size: 14 }), h('span', {}, t('back.label')));

      const notice = lastRead !== null && h('div', { className: 'dsh-inbox-notice' },
        h('span', { className: 'dsh-inbox-notice-text', role: 'status' },
          t('notice.markedRead', { title: lastRead.title })),
        h('button', {
          type: 'button', className: 'dsh-inbox-notice-action', disabled: undoing,
          onClick: handleUndo, 'aria-label': t('action.undoAria', { title: lastRead.title }),
        }, undoing ? t('action.undoing') : t('action.undo')),
        undoError !== null && h('span', { className: 'dsh-inbox-notice-error', role: 'alert' }, undoError));

      const warning = loading && slow && h('div', { className: 'dsh-inbox-slow', role: 'status' },
        h('span', { className: 'dsh-inbox-slow-mark', 'aria-hidden': 'true' }),
        h('span', {}, t('page.loadSlow')));

      let body;
      if (model.counts.total === 0 && loading) {
        body = slow ? null : h('div', { className: 'dsh-inbox-loading', role: 'status' },
          h('span', { className: 'dsh-inbox-spinner', 'aria-hidden': 'true' }),
          h('span', {}, t('page.loading')));
      } else if (model.counts.total === 0) {
        body = h('div', { className: 'dsh-inbox-empty' },
          h('div', { className: 'dsh-inbox-empty-mark' }, h(InboxGlyph, { size: 30 })),
          h('h2', { className: 'dsh-inbox-empty-title' }, t('page.emptyTitle')),
          h('p', { className: 'dsh-inbox-empty-body' }, t('page.emptyBody')));
      } else {
        body = h(React.Fragment, null,
          h('div', { className: 'dsh-inbox-stats', role: 'group', 'aria-label': t('stats.label') },
            stats.map((stat) => h('div', {
              key: stat.kind, className: 'dsh-inbox-stat' + (stat.count === 0 ? ' is-zero' : ''),
            },
            stat.count > 0 && h(StateMark, { kind: stat.kind }),
            h('span', { className: 'dsh-inbox-stat-name' }, stat.label),
            h('span', { className: 'dsh-inbox-stat-count' }, String(stat.count))))),
          ['waiting', 'running', 'unread'].map((kind) => h(InboxGroup, {
            key: kind, kind, items: model.groups[kind], now, t, marking, rowErrors, hasReadAction,
            onOpen: handleOpen, onMarkRead: handleMarkRead,
          })));
      }

      const liveText = loading
        ? ''
        : model.counts.total > 0
          ? t('summary.attention', { n: model.counts.total })
          : t('summary.none');

      return h('div', { className: 'dsh-inbox-page', 'aria-busy': loading ? 'true' : undefined },
        h('div', { className: 'dsh-inbox-content' },
          h('header', { className: 'dsh-inbox-heading' },
            h('div', null,
              h('h1', {
                ref: titleRef, id: 'dsh-inbox-title', className: 'dsh-inbox-title', tabIndex: -1,
              }, t('page.title')),
              h('p', { className: 'dsh-inbox-subtitle' }, t('page.subtitle'))),
            backButton),
          h('p', { className: 'dsh-inbox-live', role: 'status', 'aria-live': 'polite' },
            liveText),
          notice,
          warning,
          body,
          h('p', { className: 'dsh-inbox-note' }, t('footer.note'))));
    }

    function InboxSettingsSection(props) {
      const t = props.t || props.fallbackT || ((key) => key);
      const snapshot = useObservableValue(settingsStore, settingsStore.getSnapshot());
      const groupName = useId();
      const position = snapshot.dockPosition;
      const options = [
        { value: 'top', label: 'settings.position.top', hint: 'settings.position.topHint' },
        { value: 'bottom', label: 'settings.position.bottom', hint: 'settings.position.bottomHint' },
        { value: 'hidden', label: 'settings.position.hidden', hint: 'settings.position.hiddenHint' },
      ];
      return h('section', { className: 'dsh-inbox-settings' },
        h('h2', { className: 'dsh-inbox-settings-title' }, t('settings.title')),
        h('p', { className: 'dsh-inbox-settings-desc' }, t('settings.description')),
        h('div', { className: 'dsh-inbox-settings-card' },
          h('fieldset', { className: 'dsh-inbox-settings-fieldset' },
            h('legend', { className: 'dsh-inbox-settings-label' }, t('settings.position.label')),
            h('p', { className: 'dsh-inbox-settings-hint' }, t('settings.position.hint')),
            h('div', { className: 'dsh-inbox-settings-options' },
              options.map((option) => h('label', {
                key: option.value, className: 'dsh-inbox-settings-option',
              },
              h('input', {
                type: 'radio', name: groupName, value: option.value, checked: position === option.value,
                onChange: () => { setDockPosition(option.value); },
              }),
              h('span', { className: 'dsh-inbox-settings-option-text' },
                h('span', { className: 'dsh-inbox-settings-option-label' }, t(option.label)),
                h('span', { className: 'dsh-inbox-settings-option-hint' }, t(option.hint)))))))),
        h('p', { className: 'dsh-inbox-settings-note' }, t('settings.note')));
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'session-inbox: dictionaries');
      const t = ctx.locale.bind(NS);

      ctx.effect(() => {
        if (typeof document === 'undefined') return () => {};
        const style = document.createElement('style');
        style.setAttribute('data-dsh-session-inbox', 'styles');
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => { style.remove(); };
      }, 'session-inbox: styles');

      ctx.effect(() => {
        if (typeof window === 'undefined') return () => {};
        const sync = () => {
          const current = settingsStore.getSnapshot();
          const next = readStoredDockPosition();
          if (current.dockPosition !== next) settingsStore.set({ ...current, dockPosition: next });
        };
        window.addEventListener('storage', sync);
        return () => { window.removeEventListener('storage', sync); };
      }, 'session-inbox: settings sync');

      ctx.effect(() => {
        const source = ctx.uiSession && ctx.uiSession.adapter ? ctx.uiSession.adapter.current : undefined;
        if (!source || typeof source.getSnapshot !== 'function' || typeof source.subscribe !== 'function') {
          return () => {};
        }
        const sync = () => {
          const snapshot = source.getSnapshot();
          const id = snapshot && snapshot.key;
          if (typeof id === 'string' && id.length > 0) lastConversationStore.set(id);
        };
        sync();
        return source.subscribe(sync);
      }, 'session-inbox: last conversation');

      ctx.effect(() => {
        if (typeof document === 'undefined') return () => {};
        const onClick = (event) => {
          if (event.defaultPrevented || event.button !== 0
            || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          const target = event.target;
          const button = target && typeof target.closest === 'function' ? target.closest('button') : null;
          if (!button || !button.closest('nav')) return;
          if (button.getAttribute('data-dsh-inbox-quick-ready') !== 'true') return;
          if (!button.querySelector('[data-dsh-inbox-trigger]')) return;
          event.preventDefault();
          event.stopPropagation();
          toggleQuickView(button);
        };
        document.addEventListener('click', onClick, true);
        return () => {
          document.removeEventListener('click', onClick, true);
          closeQuickView();
        };
      }, 'session-inbox: quick view trigger');

      const openInbox = () => { ctx.layout.selectPanel(PANEL_ID); };
      const openSession = (sessionId) => { ctx.uiWorkspace.openSession(sessionId); };
      const markRead = (sessionId) => ctx.uiSession.sessionStatus.mark(sessionId, false);
      const markUnread = (sessionId) => ctx.uiSession.sessionStatus.mark(sessionId, true);

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main', key: PANEL_ID, locale: NS,
        inject: () => ({
          openSession, markRead, markUnread,
          readingReady: ctx.uiSession.sessionStatus.readingReady, fallbackT: t,
        }),
      }, InboxPage));

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist', id: PANEL_ID, order: 20, locale: NS,
        label: () => t('panel.label'),
      }, InboxGlyph));

      ctx.slots.inject('sidebar.panellist.trailing', () => ctx.slots.register({
        name: 'sidebar.panellist.trailing', id: PANEL_ID, order: 20, locale: NS,
        inject: () => ({
          openInbox, openSession,
          readingReady: ctx.uiSession.sessionStatus.readingReady, fallbackT: t,
        }),
      }, InboxBadge));

      ctx.slots.inject('sidebar.workspaces.header.action', () => ctx.slots.register({
        name: 'sidebar.workspaces.header.action', id: PANEL_ID, order: 100, locale: NS,
        label: () => t('panel.label'),
        inject: () => ({ openInbox, fallbackT: t }),
      }, InboxHeaderAction));

      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock', id: PANEL_ID, order: 30, locale: NS,
        inject: () => ({ openInbox, fallbackT: t, variant: 'bottom' }),
      }, InboxDock));

      ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
        name: 'conversation.session.header.actions', id: PANEL_ID, order: 30, locale: NS,
        inject: () => ({ openInbox, fallbackT: t, variant: 'top' }),
      }, InboxDock));

      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section', id: PANEL_ID, order: 70, locale: NS,
        label: () => t('settings.nav'),
        inject: () => ({ fallbackT: t }),
      }, InboxSettingsSection));
    }

    const plugin = {
      inject: ['slots', 'layout', 'locale', 'uiWorkspace', 'uiSession', 'uiSession:sessionStatus'],
      apply,
    };
    if (typeof process !== 'undefined' && process.env && process.env.DSH_INBOX_TEST === '1') {
      plugin.__test = {
        deriveInbox, statusLabel, countsSummary, normalizeDockPosition, setDockPosition,
        settingsStore, quickViewStore, openQuickView, closeQuickView, toggleQuickView,
        findMainViewSession, readStoredDockPosition, locale: { zh: ZH, en: EN },
      };
    }
    return plugin;
  },
});
