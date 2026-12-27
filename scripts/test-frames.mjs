#!/usr/bin/env bun
// Random mixtures of raw HTML and Markdown, as the article and as the slots of a page. A browser then
// parses each in a copy of the preset's frame: every part of the frame must keep its parent and its
// place. A balanced page can fail this, as the HTML parser ends elements that nobody closed.
// Usage: scripts/test-frames.mjs BINARY [SEED] [ROUNDS], each round 600 pages and 10 builds of 3 slots.
import './stop-on-error.mjs'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { launch } from './browser.mjs'

const binary = resolve(process.argv[2]), seed = Number(process.argv[3] ?? 1), ROUNDS = Number(process.argv[4] ?? 1), PAGES = 600, SLOTS = 10
let state = seed
const random = n => { state = (Math.imul(state, 1103515245) + 12345) >>> 0; return (state >>> 8) % n }
const one = list => list[random(list.length)]
const inline = ['a', 'b', 'p', 'div', 'span']
const blocks = ['li', 'dt', 'dd', 'ul', 'ol', 'dl', 'div', 'center', 'table', 'tr', 'td', 'th', 'thead', 'tbody', 'tfoot', 'details', 'summary', 'p', 'address', 'button', 'a', 'b', 'blockquote', 'figure', 'figcaption']
// A slot holds no heading and no code block.
const headings = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre']
// Closed, nested elements, as of an author who means them: `<h2><div><h3><h4>x</h4></h3></div></h2>`.
const tree = (names, depth) => {
  const name = one(names), inside = depth && random(4) ? tree(names, depth - 1) : 'x'
  return `<${name}>${inside}${random(4) ? '' : tree(names, 0)}</${name}>`
}
const nested = tags => tree(tags.includes('h2') ? ['h2', 'h3', 'h4', 'h5', 'h6', 'h2', 'h3', 'div', 'b', 'p'] : ['ul', 'li', 'div', 'table', 'tr', 'td', 'b', 'p'], 4)
const piece = tags => {
  switch (random(13)) {
    case 12: return nested(tags)
    case 0: case 1: case 2: return `<${one(tags)}${one(['', '', '', ' href="x"', ' align="center"'])}>`
    case 3: case 4: return `</${one(tags)}>`
    case 5: return one(['<table>', '<table><tr>', '<table><tr><td>', '<div>', '<ul>', '<li>', '<dl>', '</table>', '</div>', '</li>'])
    case 6: return one(['- ', '1. ', '> ', '- - ', '> - ', '  '])
    case 7: return one(['\n\n| a | b |\n|---|---|\n| c | d |\n\n', '\n\n> | a |\n> |---|\n\n', '\n\n- | a |\n  |---|\n\n', '| <table> |', '| <tr> |'])
    case 8: case 9: return one(['\n', '\n\n', '\n\n'])
    case 10: return one(['**', '*', '[', '](x)', '`', '<!-- c -->', tags.includes('h1') ? '# ' : 'w '])
    default: return one(['word ', 'x', ' '])
  }
}
const text = tags => Array.from({ length: 2 + random(28) }, () => piece(tags)).join('')
const work = mkdtempSync(join(tmpdir(), 'hemadoc-frames.'))
const content = (name, files) => {
  const repo = join(work, name)
  for (const [path, body] of Object.entries(files)) { mkdirSync(join(repo, path, '..'), { recursive: true }); writeFileSync(join(repo, path), body) }
  execFileSync('git', ['-C', repo, 'init', '-q'])
  execFileSync('git', ['-C', repo, 'add', '-A'])
  const { status, stdout, stderr } = spawnSync(binary, ['content', '--root', repo], { encoding: 'utf8', maxBuffer: 1 << 28 })
  // A `---` or an indent makes a heading or a code block of what was none: such a slot is refused.
  if (status !== 0 && stderr.includes('is not allowed in a slot')) return { pages: [] }
  if (status !== 0) throw new Error(`hemadoc ends with ${status} in ${repo}: ${stderr.slice(0, 300)}`)
  return JSON.parse(stdout)
}

/** In the page: the numbers of the payloads that move a part of the frame. */
const escapes = payloads => `const skeleton = x => '<header data-f="header"></header><div data-f="banner">' + x + '</div><div data-f="layout"><nav data-f="sidebar"></nav><main data-f="main"><div data-f="crumbs"></div><article data-f="article">' + x + '</article><div data-f="after">' + x + '</div><nav data-f="pager"></nav></main></div><footer data-f="foot"><div data-f="slot-footer">' + x + '</div><p data-f="built"></p></footer>'
  const shape = x => [...new DOMParser().parseFromString('<!doctype html><body>' + skeleton(x), 'text/html').querySelectorAll('[data-f]')]
    .map(e => [e.dataset.f, e.parentElement.dataset.f, e.previousElementSibling?.dataset.f].join(' ')).join()
  const whole = shape('')
  return ${JSON.stringify(payloads)}.flatMap((x, i) => shape(x) === whole ? [] : [i])`

const browser = await launch()
const tab = await browser.tab()
const failures = []
let pages = 0, slots = 0
for (let round = 0; round < ROUNDS; round++) {
  const sources = [], made = []
  const files = {}
  for (let i = 0; i < PAGES; i++) files[`docs/p${i}.md`] = text([...blocks, ...headings])
  for (const page of content(`${round}`, files).pages) { if (page.source in files) { sources.push(files[page.source]); made.push(page.html); pages++ } }
  for (let i = 0; i < SLOTS; i++) {
    const parts = { banner: text(blocks), after: text(blocks), footer: text(blocks) }
    const site = content(`${round}-${i}`, { 'README.md': '# R\n', 'hemadoc.toml': '[slots]\nbanner = "p/banner.md"\nafter = "p/after.md"\nfooter = "p/footer.md"\n', 'p/banner.md': parts.banner, 'p/after.md': parts.after, 'p/footer.md': parts.footer })
    for (const slot of site.slots ?? []) { sources.push(parts[slot.name]); made.push(slot.html.join('')); slots++ }
  }
  for (const i of await tab.evaluate(escapes(made))) failures.push(`from ${JSON.stringify(sources[i])}\n  to ${JSON.stringify(made[i])}`)
}
// The check must see the escape it is here for.
if ((await tab.evaluate(escapes(['<ul><li><div><li>x</li></div></li></ul>']))).length !== 1) failures.push('the check finds no escape in a known one')
await browser.close()
failures.sort((a, b) => a.length - b.length)
for (const failure of failures.slice(0, 8)) console.error(`FAIL ${failure}`)
if (failures.length) { console.error(`test-frames: ${failures.length} of ${pages} pages and ${slots} slots escape, seed ${seed}, in ${work}`); process.exit(1) }
rmSync(work, { recursive: true, force: true })
console.log(`ok: test-frames (${pages} pages and ${slots} slots, seed ${seed})`)
