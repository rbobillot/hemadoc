#!/usr/bin/env node
// Random mixtures of the Markdown and HTML that interact badly. Every page must build, close each
// tag it opens, and hold no script. Usage: scripts/test-fuzz.mjs BINARY [SEED]
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const binary = resolve(process.argv[2]), seed = Number(process.argv[3] ?? 1), BUILDS = 8, PAGES = 250
let state = seed
const random = n => { state = (Math.imul(state, 1103515245) + 12345) >>> 0; return (state >>> 8) % n }
const tags = ['h1', 'h2', 'div', 'b', 'a', 'details', 'summary', 'table', 'td', 'p', 'center', 'script', 'svg', 'pre']
const open = () => { const t = tags[random(tags.length)]; return `<${t}${['', ' id="x"', ' name=y', ' align="center"', ' onclick=z', ' id="a" name="b"'][random(6)]}>` }
const pieces = [open, open, open, () => `</${tags[random(tags.length)]}>`, () => `</${tags[random(tags.length)]}>`, () => '# ', () => '## ', () => '> ', () => '- ', () => '1. ',
  () => '\n', () => '\n\n', () => '\n\n', () => 'word ', () => 'word ', () => '&amp;', () => '&#39;', () => '[^1]: x', () => '[l](#word)', () => '[', () => '](#word)', () => '*', () => '![i](x.svg)', () => '`', () => '```\n', () => '**', () => '| a | b |\n|---|---|\n', () => '    ', () => '\t', () => '<!--', () => '-->', () => 'é', () => '<']
const VOID = new Set(['br', 'hr', 'img', 'source', 'wbr', 'input'])
/** The first problem in `html`, or nothing. */
const problem = html => {
  const stack = []
  for (const [, end, name, attributes] of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|[^">])*)>/g)) {
    if (name === 'script' || name === 'svg' || /\son/.test(attributes.replace(/"[^"]*"/g, ''))) return `unsafe ${name}${attributes}`
    if (VOID.has(name)) continue
    if (!end) stack.push(name)
    else if (stack.pop() !== name) return `</${name}> closes nothing`
  }
  return stack.length ? `<${stack.pop()}> stays open` : ''
}
const work = mkdtempSync(join(tmpdir(), 'hemadoc-fuzz.')), failures = []
for (let build = 0; build < BUILDS; build++) {
  const repo = join(work, String(build)), texts = new Map()
  mkdirSync(join(repo, 'docs'), { recursive: true })
  for (let i = 0; i < PAGES; i++) {
    const text = Array.from({ length: 3 + random(22) }, () => pieces[random(pieces.length)]()).join('')
    texts.set(`docs/p${i}`, text)
    writeFileSync(join(repo, `docs/p${i}.md`), text)
  }
  execFileSync('git', ['-C', repo, 'init', '-q'])
  execFileSync('git', ['-C', repo, 'add', '-A'])
  const { status, stdout, stderr } = spawnSync(binary, ['content', '--root', repo], { encoding: 'utf8', maxBuffer: 1 << 28 })
  if (status !== 0) { failures.push(`build ${build} ends with ${status}: ${stderr.slice(0, 300)}\n  in ${repo}`); continue }
  for (const page of JSON.parse(stdout).pages) {
    const wrong = problem(page.html)
    if (wrong) failures.push(`${wrong}\n  from ${JSON.stringify(texts.get(page.id))}\n  to ${JSON.stringify(page.html)}`)
  }
}
for (const failure of failures.slice(0, 5)) console.error(`FAIL ${failure}`)
if (failures.length) { console.error(`test-fuzz: ${failures.length} failures with seed ${seed}`); process.exit(1) }
rmSync(work, { recursive: true, force: true })
console.log(`ok: test-fuzz (${BUILDS * PAGES} pages, seed ${seed})`)
