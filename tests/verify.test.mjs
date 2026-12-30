/**
 * Zero-dependency regression tests for the session inbox plugin.
 *
 * Run with: node --test tests/verify.test.mjs
 * The tests load the real client bundle in a small mock host, so the slot
 * registrations, locale dictionaries, status derivation, and local preference
 * store all come from the shipped code rather than a parallel mock.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const source = readFileSync(fileURLToPath(new URL('../client.js', import.meta.url)), 'utf8')

function createStorage(initial = {}) {
  const values = { ...initial }
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null },
    setItem(key, value) { values[key] = String(value) },
    removeItem(key) { delete values[key] },
    values,
  }
}

function loadPlugin(options = {}) {
  const storage = createStorage(options.storage)
  const win = {
    __ModuleLoader__: {
      definition: null,
      load(definition) { this.definition = definition },
    },
    localStorage: storage,
    addEventListener() {},
    removeEventListener() {},
  }
  process.env.DSH_INBOX_TEST = '1'
  new Function('window', source)(win)
  assert.equal(win.__ModuleLoader__.definition?.id, '@local/dsh-session-inbox')

  const React = {
    createElement() { return {} },
    Fragment: 'Fragment',
    useState(value) { return [typeof value === 'function' ? value() : value, () => {}] },
    useEffect() {},
    useMemo(fn) { return fn() },
    useRef(value) { return { current: value } },
    useId() { return 'test-id' },
  }
  const registrations = []
  const dictionaries = {}
  const slots = {
    inject(_name, callback) { callback() },
    register(registration, component) {
      registrations.push({
        slot: registration.name,
        id: registration.id ?? registration.key,
        key: registration.key,
        order: registration.order,
        label: typeof registration.label === 'function' ? registration.label() : registration.label,
        injected: typeof registration.inject === 'function' ? registration.inject() : undefined,
        component: component?.name,
      })
      return () => {}
    },
  }
  const statusTable = {
    readingReady: { getSnapshot: () => true, subscribe: () => () => {} },
    mark: async () => {},
  }
  let currentKey = options.currentSession
  const currentListeners = new Set()
  const current = {
    getSnapshot: () => ({ key: currentKey }),
    subscribe(listener) { currentListeners.add(listener); return () => currentListeners.delete(listener) },
  }
  const ctx = {
    effect(fn) { return fn() },
    locale: {
      register(namespace, value) { dictionaries[namespace] = value },
      bind() {
        return (key, parameters) => {
          let text = key
          for (const [name, value] of Object.entries(parameters ?? {})) text = text.replace(`{${name}}`, String(value))
          return text
        }
      },
    },
    layout: { selectPanel() {} },
    slots,
    uiWorkspace: { openSession() {} },
    uiSession: { sessionStatus: statusTable, adapter: { current } },
  }
  const plugin = win.__ModuleLoader__.definition.factory((name) => {
    if (name === 'react') return React
    throw new Error(`unexpected require: ${name}`)
  })
  plugin.apply(ctx)

  return {
    plugin,
    registrations,
    dictionaries,
    storage,
    current: {
      set(key) { currentKey = key; for (const listener of currentListeners) listener() },
    },
  }
}

const baseSessions = {
  ids: ['run', 'ask', 'unread', 'done'],
  byId: {
    run: { id: 'run', displayTitle: 'Running task', running: true, blank: false, updatedAt: 100 },
    ask: { id: 'ask', displayTitle: 'Waiting task', running: true, blank: false, updatedAt: 200 },
    unread: { id: 'unread', displayTitle: 'Unread task', running: false, blank: false, updatedAt: 300 },
    done: { id: 'done', displayTitle: 'Read task', running: false, blank: false, updatedAt: 400 },
  },
}

function statuses(entries) {
  return new Map(entries)
}

test('registers every supported surface and keeps both locale dictionaries aligned', () => {
  const { registrations, dictionaries } = loadPlugin({ currentSession: 'done' })
  assert.deepEqual(
    registrations.map((entry) => entry.slot).sort(),
    [
      'conversation.input.dock',
      'conversation.session.header.actions',
      'main',
      'settings.section',
      'sidebar.panellist',
      'sidebar.panellist.trailing',
      'sidebar.workspaces.header.action',
    ],
  )
  assert.equal(registrations.find((entry) => entry.slot === 'conversation.input.dock').injected.variant, 'bottom')
  assert.equal(registrations.find((entry) => entry.slot === 'conversation.session.header.actions').injected.variant, 'top')
  assert.equal(registrations.find((entry) => entry.slot === 'settings.section').id, 'session-inbox')

  const zh = dictionaries['session.inbox'].zh
  const en = dictionaries['session.inbox'].en
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  for (const key of [
    'quick.title', 'quick.openPage', 'quick.emptyBody', 'quick.loadSlow',
    'back.label', 'back.aria',
    'settings.position.label', 'settings.position.top', 'settings.position.bottom',
    'settings.position.hidden', 'settings.position.topHint', 'settings.position.bottomHint',
    'settings.position.hiddenHint',
  ]) {
    assert.ok(zh[key], `missing zh key ${key}`)
    assert.ok(en[key], `missing en key ${key}`)
  }
})

test('waiting state comes from pendingInteraction and wins over running', () => {
  const { plugin } = loadPlugin({ currentSession: 'done' })
  const { deriveInbox, statusLabel } = plugin.__test
  const model = deriveInbox(
    baseSessions,
    { items: [], archivedSessionIds: [] },
    statuses([
      ['run', { running: true, completionUnread: false }],
      ['ask', { running: true, pendingInteraction: { kind: 'question' }, completionUnread: false }],
      ['unread', { running: false, completionUnread: true }],
      ['done', { running: false, completionUnread: false }],
    ]),
  )
  assert.deepEqual(model.counts, { waiting: 1, running: 1, unread: 1, total: 3 })
  assert.deepEqual(model.groups.waiting.map((item) => item.id), ['ask'])
  assert.equal(statusLabel(model.groups.waiting[0], (key) => key), 'status.question')
  assert.equal(statusLabel({ kind: 'waiting', pendingKind: 'approval' }, (key) => key), 'status.approval')
  assert.equal(statusLabel({ kind: 'waiting', pendingKind: 'plan-review' }, (key) => key), 'status.planReview')
  assert.equal(statusLabel({ kind: 'waiting', pendingKind: 'future' }, (key) => key), 'status.pending')
})

test('clearing the pending interaction removes the waiting row and restores running', () => {
  const { plugin } = loadPlugin({ currentSession: 'done' })
  const { deriveInbox } = plugin.__test
  const onlyAsk = { ids: ['ask'], byId: { ask: baseSessions.byId.ask } }
  const before = deriveInbox(
    onlyAsk,
    { items: [], archivedSessionIds: [] },
    statuses([['ask', { running: true, pendingInteraction: { kind: 'question' } }]]),
  )
  assert.equal(before.counts.waiting, 1)
  const after = deriveInbox(
    onlyAsk,
    { items: [], archivedSessionIds: [] },
    statuses([['ask', { running: true }]]),
  )
  assert.equal(after.counts.waiting, 0)
  assert.deepEqual(after.groups.running.map((item) => item.id), ['ask'])
})

test('filters blank, subagent, side, archived, and idle sessions while keeping running fallback', () => {
  const { plugin } = loadPlugin({ currentSession: 'done' })
  const { deriveInbox } = plugin.__test
  const sessions = {
    ids: ['blank', 'sub', 'side', 'arch', 'idle', 'run'],
    byId: {
      blank: { id: 'blank', displayTitle: 'Blank', blank: true, running: true },
      sub: { id: 'sub', displayTitle: 'Subagent', origin: 'subagent', running: true, updatedAt: 1 },
      side: { id: 'side', displayTitle: 'Side', origin: 'side', running: true, updatedAt: 2 },
      arch: { id: 'arch', displayTitle: 'Archived', running: true, updatedAt: 3 },
      idle: { id: 'idle', displayTitle: 'Idle', running: false, updatedAt: 4 },
      run: { id: 'run', displayTitle: 'Run', running: true, updatedAt: 5 },
    },
  }
  const model = deriveInbox(sessions, { items: [], archivedSessionIds: ['arch'] }, statuses([]))
  assert.deepEqual(model.groups.running.map((item) => item.id), ['run'])
  assert.equal(model.counts.total, 1)
})

test('all-clear state yields no visible groups', () => {
  const { plugin } = loadPlugin({ currentSession: 'done' })
  const { deriveInbox } = plugin.__test
  const model = deriveInbox(
    baseSessions,
    { items: [], archivedSessionIds: [] },
    statuses([
      ['run', { running: false }],
      ['ask', { running: false }],
      ['unread', { running: false, completionUnread: false }],
      ['done', { running: false }],
    ]),
  )
  assert.equal(model.counts.total, 0)
  assert.deepEqual(model.groups, { running: [], waiting: [], unread: [] })
})

test('dock position defaults to top, normalizes invalid values, and persists changes', () => {
  const first = loadPlugin()
  const { normalizeDockPosition, setDockPosition, settingsStore } = first.plugin.__test
  assert.equal(settingsStore.getSnapshot().dockPosition, 'top')
  assert.equal(normalizeDockPosition('top'), 'top')
  assert.equal(normalizeDockPosition('bottom'), 'bottom')
  assert.equal(normalizeDockPosition('hidden'), 'hidden')
  assert.equal(normalizeDockPosition('sideways'), 'top')
  assert.equal(normalizeDockPosition(undefined), 'top')

  setDockPosition('bottom')
  assert.equal(settingsStore.getSnapshot().dockPosition, 'bottom')
  assert.deepEqual(JSON.parse(first.storage.getItem('dsh-session-inbox.settings.v1')), { dockPosition: 'bottom' })

  const second = loadPlugin({ storage: { 'dsh-session-inbox.settings.v1': JSON.stringify({ dockPosition: 'hidden' }) } })
  assert.equal(second.plugin.__test.settingsStore.getSnapshot().dockPosition, 'hidden')

  const corrupt = loadPlugin({ storage: { 'dsh-session-inbox.settings.v1': '{not json' } })
  assert.equal(corrupt.plugin.__test.settingsStore.getSnapshot().dockPosition, 'top')
})

test('quick-view state opens, toggles closed, and restores focus to its trigger', () => {
  const { plugin } = loadPlugin()
  const { quickViewStore, openQuickView, closeQuickView, toggleQuickView } = plugin.__test
  let focused = 0
  const anchor = { focus() { focused += 1 } }
  assert.deepEqual(quickViewStore.getSnapshot(), { open: false, anchor: null })
  openQuickView(anchor)
  assert.equal(quickViewStore.getSnapshot().open, true)
  assert.equal(quickViewStore.getSnapshot().anchor, anchor)
  toggleQuickView(anchor)
  assert.deepEqual(quickViewStore.getSnapshot(), { open: false, anchor: null })
  assert.equal(focused, 1)
  openQuickView(anchor)
  closeQuickView()
  assert.deepEqual(quickViewStore.getSnapshot(), { open: false, anchor: null })
})

test('the last viewed conversation is tracked even when it is not in the inbox', () => {
  const { plugin } = loadPlugin({ currentSession: 'done' })
  const { findMainViewSession } = plugin.__test
  const sessions = {
    ids: ['read', 'ask'],
    byId: {
      read: { id: 'read', displayTitle: 'Read', retainedBy: { mainView: 1 } },
      ask: { id: 'ask', displayTitle: 'Ask', running: true, retainedBy: {} },
    },
  }
  assert.equal(findMainViewSession(sessions), 'read')
  sessions.byId.read.retainedBy = {}
  assert.equal(findMainViewSession(sessions), undefined)
})
