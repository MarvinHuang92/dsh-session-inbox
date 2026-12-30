#!/usr/bin/env node
/**
 * Validate that a release tag matches package.json and print the matching
 * CHANGELOG section as GitHub Release notes.
 *
 * Usage: node scripts/release-notes.mjs vX.Y.Z
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)

const tag = process.argv[2]
if (!tag || !/^v\d+\.\d+\.\d+$/.test(tag)) {
  console.error('Usage: node scripts/release-notes.mjs vX.Y.Z')
  process.exit(1)
}

const version = tag.slice(1)
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
if (pkg.version !== version) {
  console.error(`Tag ${tag} does not match package.json version ${pkg.version}.`)
  process.exit(1)
}

const lines = readFileSync('CHANGELOG.md', 'utf8').split(/\r?\n/)
const start = lines.findIndex((line) => line.startsWith(`## [${version}]`))
if (start === -1) {
  console.error(`CHANGELOG.md has no section for ${version}.`)
  process.exit(1)
}
let end = lines.findIndex((line, index) => index > start && /^## \[/.test(line))
if (end === -1) end = lines.length

const body = lines.slice(start + 1, end).join('\n').trim()
if (!body) {
  console.error(`CHANGELOG.md section for ${version} is empty.`)
  process.exit(1)
}

console.log(body)
