#!/usr/bin/env bun
// Each package uses only the packages it declares, and only `app` does I/O.
// Blood accepts both without a word (wiki/blood-issues.md), so the gate has to look. This finds mistakes, not
// someone hiding a name on purpose, for example by splitting it over two lines.
import './stop-on-error.mjs'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const problems = []

// Comments and text are not code. A string with `${` may hold code, so it stays.
const code = source => source.replace(/\/\/.*|'(?:\\.[^']*|[^'\\])'|"""[\s\S]*?"""|"(?:\\.|[^"\\])*"/g,
  text => text.startsWith('"') && text.includes('${') ? text : text.replace(/[^\n]/g, ' '))

for (const name of ['content', 'core', 'theme', 'app', 'playground']) {
  const own = `hemadoc.${name}`
  const manifest = readFileSync(`${root}${name}/package.blood`, 'utf8').replace(/\/\/.*/g, '')
  const declared = [...manifest.matchAll(/Dep \{ name: "([\w.]+)"/g)].map(m => m[1])
  for (const file of readdirSync(root + name, { recursive: true }).filter(f => f.endsWith('.blood') && f !== 'package.blood')) {
    code(readFileSync(`${root}${name}/${file}`, 'utf8')).split('\n').forEach((line, i) => {
      const at = `${name}/${file}:${i + 1}`
      for (const [used] of line.matchAll(/\bhemadoc\.(?:content|core|theme|app|playground)\b|(?<![\w.])(?:color|git|http|md|mermaid|syntax|toml)(?=\.)/g)) {
        if (used !== own && !declared.includes(used)) problems.push(`${at} uses ${used}, which ${name}/package.blood does not declare`)
      }
      const io = name !== 'app' && line.match(/\bstd\.(?:sys|os|net|process)\.\w+/)
      if (io) problems.push(`${at} uses ${io[0]}; only app does I/O`)
    })
  }
}
for (const problem of problems) console.error(problem)
if (problems.length) process.exit(1)
console.log('ok: test-boundaries')
