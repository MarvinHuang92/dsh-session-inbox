#!/usr/bin/env node
/**
 * Prepare a release: run tests, bump package.json version, add a CHANGELOG
 * entry from commits since the last tag, commit, tag, and push.
 *
 * Usage: npm run release -- <patch|minor|major> [--dry-run] [--no-push]
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)

const args = process.argv.slice(2)
const help = args.includes('--help') || args.includes('-h')
const dryRun = args.includes('--dry-run')
const noPush = args.includes('--no-push')
const bump = args.find((arg) => !arg.startsWith('-'))

function fail(message) {
  console.error(`\n✗ ${message}`)
  process.exit(1)
}

function usage() {
  console.log('Usage: npm run release -- <patch|minor|major> [--dry-run] [--no-push]')
  console.log('')
  console.log('  patch     0.1.0 -> 0.1.1 (fixes, docs, maintenance)')
  console.log('  minor     0.1.0 -> 0.2.0 (backward-compatible features)')
  console.log('  major     0.1.0 -> 1.0.0 (breaking changes)')
  console.log('  --dry-run print the planned version and changelog entry without writing')
  console.log('  --no-push commit and tag locally, do not push to origin')
}

if (help) {
  usage()
  process.exit(0)
}
if (!['patch', 'minor', 'major'].includes(bump)) {
  usage()
  fail('Invalid or missing bump type.')
}

function git(...gitArgs) {
  return execFileSync('git', gitArgs, { encoding: 'utf8' }).trim()
}

function tryGit(...gitArgs) {
  try {
    return git(...gitArgs)
  } catch {
    return null
  }
}

const status = git('status', '--porcelain')
if (status) fail('Working tree is not clean. Commit or stash your changes before releasing.')

const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
if (branch !== 'main') fail(`Releases must run on the main branch (current: ${branch}).`)

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const current = pkg.version
if (!/^\d+\.\d+\.\d+$/.test(current)) {
  fail(`package.json version is not a plain SemVer value: ${current}`)
}

const [major, minor, patch] = current.split('.').map(Number)
const next =
  bump === 'major' ? `${major + 1}.0.0`
    : bump === 'minor' ? `${major}.${minor + 1}.0`
      : `${major}.${minor}.${patch + 1}`
const tag = `v${next}`
if (tryGit('rev-parse', '-q', '--verify', `refs/tags/${tag}`)) {
  fail(`Tag ${tag} already exists.`)
}

console.log(`Release ${current} -> ${next} (${tag})`)

console.log('\nRunning tests...')
const tests = spawnSync(process.execPath, ['--test', 'tests/verify.test.mjs'], { stdio: 'inherit' })
if (tests.status !== 0) fail('Tests failed; release aborted.')

const lastTag = tryGit('describe', '--tags', '--abbrev=0')
const range = lastTag ? `${lastTag}..HEAD` : 'HEAD'
const subjects = git('log', '--no-merges', '--pretty=format:%s', range).split(/\r?\n/).filter(Boolean)
const commits = subjects.filter((subject) => !/^chore\(release\):/i.test(subject))

const groups = { Added: [], Fixed: [], Changed: [] }
for (const subject of commits) {
  const match = subject.match(/^(\w+)(?:\([^)]*\))?(!)?:\s*(.+)$/)
  const type = match ? match[1].toLowerCase() : ''
  const text = match ? match[3] : subject
  if (type === 'feat') groups.Added.push(text)
  else if (type === 'fix') groups.Fixed.push(text)
  else groups.Changed.push(text)
}
if (!groups.Added.length && !groups.Fixed.length && !groups.Changed.length) {
  groups.Changed.push('Maintenance release.')
}

const date = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())
const entryLines = [`## [${next}] - ${date}`, '']
for (const [heading, items] of Object.entries(groups)) {
  if (!items.length) continue
  entryLines.push(`### ${heading}`, '')
  for (const item of items) entryLines.push(`- ${item}`)
  entryLines.push('')
}
while (entryLines.at(-1) === '') entryLines.pop()

const lines = readFileSync('CHANGELOG.md', 'utf8').split(/\r?\n/)
const unreleasedIndex = lines.findIndex((line) => line.trim() === '## [Unreleased]')
if (unreleasedIndex === -1) fail('CHANGELOG.md must contain a "## [Unreleased]" section.')
let nextSectionIndex = lines.findIndex((line, index) => index > unreleasedIndex && /^## \[/.test(line))
if (nextSectionIndex === -1) nextSectionIndex = lines.length
const before = lines.slice(0, nextSectionIndex)
while (before.length && before.at(-1).trim() === '') before.pop()
const after = lines.slice(nextSectionIndex)
const updatedChangelog = [...before, '', ...entryLines, '', ...after].join('\n').replace(/\n+$/, '\n')

console.log('\nPlanned CHANGELOG entry:\n')
console.log(entryLines.join('\n'))

if (dryRun) {
  console.log('\nDry run: no files were changed.')
  process.exit(0)
}

pkg.version = next
writeFileSync('package.json', `${JSON.stringify(pkg, null, 2)}\n`)
writeFileSync('CHANGELOG.md', updatedChangelog)

const check = spawnSync('git', ['diff', '--check'], { stdio: 'inherit' })
if (check.status !== 0) fail('Whitespace check failed; fix the files and retry.')

git('add', 'package.json', 'CHANGELOG.md')
git('commit', '-m', `chore(release): ${tag}`)
git('tag', '-a', tag, '-m', `Release ${tag}`)
console.log(`\n✓ Created commit and tag ${tag}.`)

if (noPush) {
  console.log(`Skipping push (--no-push). Push later with: git push origin main && git push origin ${tag}`)
  process.exit(0)
}

console.log('\nPushing main and tag...')
execFileSync('git', ['push', 'origin', 'main'], { stdio: 'inherit' })
execFileSync('git', ['push', 'origin', tag], { stdio: 'inherit' })
console.log(`\n✓ Pushed main and ${tag}. The Release workflow will publish the GitHub Release.`)
