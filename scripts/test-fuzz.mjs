#!/usr/bin/env bun
// Random mixtures of the Markdown and HTML that interact badly. Every page must build, close each
// tag it opens, end no list item behind a browser's back, hold no script, and put no code block inside a link. Its parts join back into it, are cut
// between tags, list its headings and code blocks, balance its folds, and stay balanced when a theme
// wraps sections around the outer headings. The last builds keep `class` and `data-` attributes: no tag may
// then write one twice, or a name of the site's own. A last build draws random Mermaid blocks: each
// picture holds only the elements and attributes of a short list, and no id. Usage: scripts/test-fuzz.mjs BINARY [SEED]
import './stop-on-error.mjs'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const binary = resolve(process.argv[2]), seed = Number(process.argv[3] ?? 1), BUILDS = 12, KEEPING = 4, PAGES = 250
let state = seed
const random = n => { state = (Math.imul(state, 1103515245) + 12345) >>> 0; return (state >>> 8) % n }
const tags = ['h1', 'h2', 'div', 'b', 'a', 'details', 'summary', 'table', 'td', 'p', 'center', 'script', 'svg', 'pre', 'ul', 'ol', 'dl', 'li', 'dt', 'dd']
const open = () => { const t = tags[random(tags.length)]; return `<${t}${['', ' id="x"', ' name=y', ' align="center"', ' onclick=z', ' id="a" name="b"', ' class="code mine" CLASS=x', ' Data-Do=copy data-x="&#34;>"', " class='\"><script>' data-y='<hd-snippet'", ' data-"z=1 class="c&#111;de&#9;hd-h1"'][random(10)]}>` }
const pieces = [open, open, open, () => `</${tags[random(tags.length)]}>`, () => `</${tags[random(tags.length)]}>`, () => '<details>', () => '<details>\n<summary>s</summary>\n\n', () => '<summary>', () => '</summary>', () => '</details>', () => '# ', () => '## ', () => '> ', () => '- ', () => '1. ',
  () => '<a href="#word">', () => '<a href="#word">\n\n', () => '```\nls\n```\n', () => '\n', () => '\n\n', () => '\n\n', () => 'word ', () => 'word ', () => '&amp;', () => '&#39;', () => '[^1]: x', () => '\n\n[^1]: ', () => '\n[^a]: ', () => '[^1]', () => '[^a]', () => '\n\n    ', () => '\n\n    - ', () => '[l](#word)', () => '[', () => '](#word)', () => '*', () => '![i](x.svg)', () => '![[x.svg]]', () => '![[x.svg|20x30]]', () => '![[x.svg|a "b" &lt;i&gt;]]', () => '![[', () => '|', () => ']]', () => '`', () => '```\n', () => '**', () => '| a | b |\n|---|---|\n', () => '    ', () => '\t', () => '<!--', () => '-->', () => 'é', () => '<']
const VOID = new Set(['br', 'hr', 'img', 'source', 'wbr', 'input'])
/** The first problem in `html`, or nothing. */
const problem = html => {
  const stack = []
  for (const [, end, name, attributes] of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|[^">])*)>/g)) {
    const written = [...attributes.matchAll(/\s([^\s=]+)(?:="([^"]*)")?/g)]
    const names = written.map(m => m[1]), own = written.find(m => m[1] === 'class')?.[2].split(' ') ?? []
    if (new Set(names).size !== names.length) return `twice in ${name}${attributes}`
    // hemadoc's own elements carry these; an author's `<div>` or `<b>` must not.
    if (name === 'b' && (names.some(n => n.startsWith('data-do')) || own.some(c => c === 'code' || c.startsWith('hd-')))) return `reserved in ${name}${attributes}`
    if (name === 'script' || name === 'svg' || /\son/.test(attributes.replace(/"[^"]*"/g, ''))) return `unsafe ${name}${attributes}`
    if (VOID.has(name)) continue
    if (!end && name === 'hd-snippet' && stack.includes('a')) return 'a code block inside a link'
    if (!end) stack.push(name)
    else if (stack.pop() !== name) return `</${name}> closes nothing`
  }
  return stack.length ? `<${stack.pop()}> stays open` : ''
}
/** The elements inside which a browser leaves an open item of a list alone when another starts. */
const HOLDERS = /^(ul|ol|dl|blockquote|details|summary|figure|figcaption|pre|h[1-6]|table|thead|tbody|tr|th|td|li|dt|dd)$/
/** Where a browser would end an item that hemadoc did not end. A balanced page can still do this:
 * the HTML parser closes an open `<li>`, `<dt>` or `<dd>` through a `<div>`, and the end tags that
 * follow then close what is around the page. */
const itemProblem = html => {
  const stack = []
  const cut = name => { const at = stack.lastIndexOf(name); if (at >= 0) stack.length = at }
  for (const [, end, name] of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)(?:"[^"]*"|[^">])*>/g)) {
    if (VOID.has(name)) continue
    if (end) { cut(name); continue }
    if (/^(tr|th|td)$/.test(name) && !stack.includes('table')) continue
    // A table straight in a table ends it, and all that is inside.
    if (name === 'table' && stack.findLast(one => /^(table|thead|tbody|tr|th|td)$/.test(one))?.match(/^(table|thead|tbody|tr)$/)) cut('table')
    if (/^h[1-6]$/.test(name) && /^h[1-6]$/.test(stack.at(-1) ?? '')) stack.pop()
    if (name === 'li' || name === 'dt' || name === 'dd') {
      const same = name === 'li' ? /^li$/ : /^d[td]$/
      const open = stack.findLast(one => same.test(one) || HOLDERS.test(one))
      if (open && same.test(open)) return `<${name}> ends the <${open}> it is inside`
    }
    stack.push(name)
  }
  return ''
}
/** How many elements `html` leaves open. */
const depth = html => [...html.matchAll(/<(\/?)([a-z][a-z0-9-]*)(?:"[^"]*"|[^">])*>/g)]
  .reduce((n, [, end, name]) => n + (VOID.has(name) ? 0 : end ? -1 : 1), 0)
/** The elements that a fold may stand in. */
const CONTAINERS = new Set(['blockquote', 'dd', 'details', 'div', 'dl', 'figure', 'li', 'ol', 'ul'])
/** The first thing wrong with the folds of `parts`, or nothing. */
const foldsProblem = parts => {
  const stack = [], folds = []
  let before = ''
  for (const part of parts) {
    if (/[<>]/.test(part.html.replace(/<\/?[a-z][a-z0-9-]*(?:"[^"]*"|[^"<>])*>/g, ''))) return `a cut inside a tag in ${part.kind}`
    if (part.kind === 'fold') {
      if (!part.html.startsWith('<details')) return 'a fold without <details>'
      for (const [, end, name] of before.matchAll(/<(\/?)([a-z][a-z0-9-]*)(?:"[^"]*"|[^">])*>/g)) {
        if (VOID.has(name)) continue
        if (end) stack.pop()
        else stack.push(name)
      }
      before = ''
      const inline = stack.find(name => !CONTAINERS.has(name))
      if (inline) return `a fold inside <${inline}>`
      folds.push('')
    }
    if (part.kind === 'fold-end' && (part.html !== '</details>' || !folds.length)) return 'a fold-end that ends no fold'
    before += part.html
    for (let i = 0; i < folds.length; i++) folds[i] += part.html
    if (part.kind === 'fold-end') {
      const broken = problem(folds.pop())
      if (broken) return `inside a fold: ${broken}`
    }
  }
  return folds.length ? 'a fold without fold-end' : ''
}
/** The first way the parts of `page` differ from it, or nothing. */
const partsProblem = ({ html, parts, headings, snippets }) => {
  if (parts.map(part => part.html).join('') !== html) return 'parts do not join into html'
  const ids = (...kinds) => JSON.stringify(parts.filter(part => kinds.includes(part.kind)).map(part => part.id))
  if (ids('title', 'heading') !== JSON.stringify(headings.map(h => h.id))) return 'headings differ'
  if (ids('snippet') !== JSON.stringify(snippets.map(s => s.id))) return 'snippets differ'
  const folds = foldsProblem(parts)
  if (folds) return folds
  let before = ''
  for (const part of parts) {
    if ((part.kind === 'heading' || part.kind === 'title') && part.nested !== depth(before) > 0) return `nested is ${part.nested} for ${part.id}`
    before += part.html
  }
  const inner = parts.map(part => problem(part.inner)).find(Boolean)
  if (inner) return `inner: ${inner}`
  let open = false
  const wrapped = parts.map(part => {
    if (part.kind !== 'heading' || part.nested) return part.html
    const end = open ? '</section>' : ''
    open = true
    return `${end}<section>${part.html}`
  }).join('') + (open ? '</section>' : '')
  const broken = problem(wrapped)
  return broken && `wrapped in sections: ${broken}`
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
  writeFileSync(join(repo, 'docs/x.svg'), '<svg/>')
  if (build >= BUILDS - KEEPING) writeFileSync(join(repo, 'hemadoc.toml'), '[html]\nkeep = ["class", "data-*"]\n')
  execFileSync('git', ['-C', repo, 'init', '-q'])
  execFileSync('git', ['-C', repo, 'add', '-A'])
  const { status, stdout, stderr } = spawnSync(binary, ['content', '--root', repo], { encoding: 'utf8', maxBuffer: 1 << 28 })
  if (status !== 0) { failures.push(`build ${build} ends with ${status}: ${stderr.slice(0, 300)}\n  in ${repo}`); continue }
  for (const page of JSON.parse(stdout).pages) {
    const wrong = problem(page.html) || itemProblem(page.html) || partsProblem(page)
    if (wrong) failures.push(`${wrong}\n  from ${JSON.stringify(texts.get(page.id))}\n  to ${JSON.stringify(page.html)}`)
  }
}
// ---- Pictures of `plugins.mermaid`
const SVG_TAGS = new Set(['svg', 'rect', 'path', 'circle', 'text'])
const SVG_NAMES = new Set(('role aria-label class xmlns width height viewBox x y rx d cx cy r fill fill-opacity stroke stroke-opacity stroke-width '
  + 'stroke-linecap stroke-linejoin stroke-dasharray text-anchor dominant-baseline font-family font-size font-weight font-style').split(' '))
const words = ['A', 'B', 'C', 'end', '"x"', '[*]', '&quot;', '</text><script>', '" onload="x', 'javascript:alert(1)', 'url(//x.y)', '#f00', '\u202e', '\u0001', 'é', '&lt;', '`', '**b**', '%%', '{', '}', ':', ';', '|', '']
const word = () => words[random(words.length)]
const kinds = {
  flowchart: [() => `${word()} --> ${word()}`, () => `A[${word()}] -->|${word()}| B((${word()}))`, () => `subgraph ${word()}`, () => 'end', () => `style A fill:${word()},stroke:${word()}`, () => `classDef k color:${word()}`, () => `class A k`, () => `click A ${word()}`, () => `accTitle: ${word()}${word()}`, () => `linkStyle 0 stroke:${word()}`, () => `A & B -.- C{${word()}}`],
  sequenceDiagram: [() => `participant ${word()} as ${word()}`, () => `A->>B: ${word()}`, () => `B--x${word()}: ${word()}`, () => `Note over A,B: ${word()}`, () => `loop ${word()}`, () => `rect ${word()}`, () => 'end', () => `alt ${word()}`, () => 'activate A', () => 'deactivate A', () => `title ${word()}`],
  'stateDiagram-v2': [() => `${word()} --> ${word()}: ${word()}`, () => `state ${word()} {`, () => '}', () => `state "${word()}" as s`, () => `note left of A: ${word()}`, () => '--', () => `style A fill:${word()}`],
  classDiagram: [() => `class ${word()}["${word()}"]`, () => `A <|-- B : ${word()}`, () => `A : ${word()}`, () => 'class A {', () => '}', () => `A "${word()}" o-- "${word()}" C`, () => `click A href "${word()}"`, () => `title ${word()}`],
  pie: [() => `"${word()}" : ${random(100)}`, () => `title ${word()}`],
}
const picture = () => {
  const kind = Object.keys(kinds)[random(5)]
  const head = random(4) ? '' : `---\ntitle: ${word()}${word()}\n---\n`
  return `\`\`\`mermaid\n${head}${kind}\n${Array.from({ length: 1 + random(8) }, () => kinds[kind][random(kinds[kind].length)]()).join('\n')}\n\`\`\`\n`
}
const svgProblem = svg => {
  for (const [, end, name, attributes] of svg.matchAll(/<(\/?)([^\s>\/]*)((?:"[^"]*"|[^">])*)>/g)) {
    if (!SVG_TAGS.has(name)) return `<${name}>`
    const rest = attributes.replace(/\s[^\s=]+="[^"]*"/g, '').trim()
    if (rest !== '' && rest !== '/') return `loose text in ${name}: ${rest}`
    const odd = [...attributes.matchAll(/\s([^\s=]+)="/g)].map(m => m[1]).find(one => end || !SVG_NAMES.has(one))
    if (odd) return `${odd} on ${name}`
  }
  return /<(?![\/a-z])/.test(svg) ? 'a loose <' : ''
}
const diagrams = join(work, 'diagrams')
mkdirSync(join(diagrams, 'docs'), { recursive: true })
const blocks = new Map()
for (let i = 0; i < PAGES; i++) {
  const own = Array.from({ length: 4 }, picture)
  blocks.set(`docs/p${i}`, own)
  writeFileSync(join(diagrams, `docs/p${i}.md`), own.join('\n'))
}
writeFileSync(join(diagrams, 'hemadoc.toml'), '[plugins]\nmermaid = true\n')
execFileSync('git', ['-C', diagrams, 'init', '-q'])
execFileSync('git', ['-C', diagrams, 'add', '-A'])
const made = spawnSync(binary, ['content', '--root', diagrams], { encoding: 'utf8', maxBuffer: 1 << 28 })
let pictures = 0
if (made.status !== 0) failures.push(`the diagrams end with ${made.status}: ${made.stderr.slice(0, 300)}\n  in ${diagrams}`)
else for (const page of JSON.parse(made.stdout).pages) {
  page.snippets.forEach((snippet, n) => {
    if (!snippet.svg) return
    pictures++
    const wrong = svgProblem(snippet.svg)
    if (wrong) failures.push(`${wrong}\n  from ${JSON.stringify(blocks.get(page.id)[n])}\n  to ${JSON.stringify(snippet.svg.slice(0, 2000))}`)
  })
}
// Too few drawn would check nothing.
if (made.status === 0 && pictures < 200) failures.push(`only ${pictures} of ${PAGES * 4} random diagrams were drawn`)

for (const failure of failures.slice(0, 5)) console.error(`FAIL ${failure}`)
if (failures.length) { console.error(`test-fuzz: ${failures.length} failures with seed ${seed}`); process.exit(1) }
rmSync(work, { recursive: true, force: true })
console.log(`ok: test-fuzz (${BUILDS * PAGES} pages, seed ${seed})`)
