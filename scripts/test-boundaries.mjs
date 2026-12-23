#!/usr/bin/env node
// Each package uses only the packages it declares, and only `app` does I/O.
// Blood 0.0.19 accepts both without a word, so the gate has to look.
import { readFileSync, readdirSync } from 'node:fs'

const root = new URL('..', import.meta.url).pathname
const problems = []
for (const name of ['content', 'core', 'theme', 'app']) {
  const declared = [...readFileSync(`${root}${name}/package.blood`, 'utf8').matchAll(/Dep \{ name: "hemadoc\.(\w+)"/g)].map(m => m[1])
  for (const file of readdirSync(root + name).filter(f => f.endsWith('.blood') && f !== 'package.blood')) {
    readFileSync(`${root}${name}/${file}`, 'utf8').split('\n').forEach((line, i) => {
      if (line.trimStart().startsWith('//')) return
      for (const [, used] of line.matchAll(/\bhemadoc\.(content|core|theme|app)\b/g)) {
        if (used !== name && !declared.includes(used)) problems.push(`${name}/${file}:${i + 1} uses hemadoc.${used}, which ${name}/package.blood does not declare`)
      }
      const io = name !== 'app' && line.match(/\bstd\.(?:sys|os|net|process)\.\w+/)
      if (io) problems.push(`${name}/${file}:${i + 1} uses ${io[0]}; only app does I/O`)
    })
  }
}
for (const problem of problems) console.error(problem)
if (problems.length) process.exit(1)
console.log('ok: test-boundaries')
