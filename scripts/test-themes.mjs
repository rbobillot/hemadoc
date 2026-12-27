#!/usr/bin/env bun
// The contract is documented, and the example themes work. Usage: scripts/test-themes.mjs BINARY
import './stop-on-error.mjs'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'
import { launch } from './browser.mjs'

const root = new URL('..', import.meta.url).pathname
const docs = readFileSync(join(root, 'docs/content-json.md'), 'utf8')
const contract = readFileSync(join(root, 'content/content.blood'), 'utf8').split('pub enum DecodeError')[0]
for (const [, field] of contract.matchAll(/^    pub (\w+):/gm)) assert(docs.includes(`\`${field}\``), `docs/content-json.md does not mention ${field}`)
// The table of classes is what the highlighter can write: no more, no less.
const highlighter = readFileSync(join(root, 'core/highlight.blood'), 'utf8')
const tones = highlighter.split('fn tone_class')[1].split('\n}\n')[0]
const written = [...tones.matchAll(/=> "(\w+)"/g), ...highlighter.matchAll(/\bclass = "(\w+)"/g)].map(m => m[1])
const tabled = [...docs.matchAll(/^\| `tok-(\w+)` \|/gm)].map(m => m[1])
assert.deepEqual([...tabled].sort(), [...new Set(written)].sort(), 'the classes in docs/content-json.md')

const work = mkdtempSync(join(tmpdir(), 'hemadoc-themes-'))
const repo = join(work, 'repo'), site = join(work, 'site')
const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args])
execFileSync('git', ['init', '-q', repo])
mkdirSync(join(repo, 'docs'))
writeFileSync(join(repo, 'README.md'), '# A & B\n\nHi.\n\n```js\nlet a = 1 < 2\nlet b = "$&"\nlet c = 3\n```\n\n[other](docs/other.md)\n')
writeFileSync(join(repo, 'docs/other.md'), '# Other\n\nText.\n')
writeFileSync(join(repo, 'a.js'), 'let a = 1 < 2\nlet b = "$&"\nlet c = 3\n')
writeFileSync(join(repo, 'hemadoc.toml'), '[theme]\npreset = "none"\nanything = "goes"\n')
git('add', '-A'); git('commit', '-qm', 'x')
execFileSync(resolve(process.argv[2]), ['build', '--root', repo, '--out', site, '--repository', 'o/r'], { stdio: 'pipe' })
assert(!existsSync(join(site, 'index.html')))
assert.deepEqual(JSON.parse(readFileSync(join(site, 'content.json'))).theme, { preset: 'none', options: [{ key: 'anything', value: 'goes' }] })
// Each example draws the same content. The Blood one is compiled first, from the repository root.
const bloodTheme = join(work, 'blood-theme')
execFileSync('blood', ['build', 'hemadoc.example_theme.main', '-o', bloodTheme], { cwd: root, stdio: 'pipe' })
const themes = { js: ['bun', join(root, 'examples/js-theme/build.mjs')], ts: ['bun', join(root, 'examples/ts-theme/build.ts')], blood: [bloodTheme] }
const drawn = {}
for (const [name, [program, ...args]] of Object.entries(themes)) {
  const copy = join(work, `site-${name}`)
  cpSync(site, copy, { recursive: true })
  execFileSync(program, [...args, copy], { stdio: 'pipe' })
  const html = drawn[name] = readFileSync(join(copy, 'index.html'), 'utf8')
  assert.match(html, /<h1>A &amp; B<\/h1>/, name)
  assert.match(html, /<figcaption>js <a href="https:\/\/github\.com\/o\/r\/blob\/[0-9a-f]{40}\/a\.js#L1-L3">a\.js:1<\/a>/, name)
  assert(!html.includes('hd-snippet') && html.includes('href="docs/other.html"') && html.includes('class="tok-'), name)
  assert(existsSync(join(copy, 'docs/other.html')) && existsSync(join(copy, 'theme.css')), name)
  // A web server must be able to read what a theme writes.
  for (const file of ['index.html', 'docs/other.html', 'theme.css']) assert(statSync(join(copy, file)).mode & 0o044, `${name}: ${file} is private`)
}
// The TypeScript example is the JavaScript one with types.
assert.equal(drawn.ts, drawn.js)
// The JavaScript example wraps each section and lists them for search, from `parts` alone.
const parted = join(work, 'parted')
writeFileSync(join(work, 'README.md'), readFileSync(join(repo, 'README.md')))
writeFileSync(join(repo, 'README.md'), '# Seeds\n\nIntro.\n\n## Water <b>often\n\nA can &amp; a hose.\n\n> ## Quoted\n\nStill watering.\n\n```sh\nls\n```\n\n## Été 🌱\n\nSun.\n')
execFileSync(resolve(process.argv[2]), ['build', '--root', repo, '--out', parted, '--repository', 'o/r'], { stdio: 'pipe' })
for (const [name, [program, ...args]] of Object.entries(themes)) {
  const copy = `${parted}-${name}`
  cpSync(parted, copy, { recursive: true })
  execFileSync(program, [...args, copy], { stdio: 'pipe' })
  const html = drawn[name] = readFileSync(join(copy, 'index.html'), 'utf8')
  assert(!html.includes('hd-snippet') && html.includes('<figure class="hd-code">'), name)
  if (name === 'blood') continue
  // Two sections: the quoted heading is inside the first.
  assert.equal(html.split('<section>').length, 3, name)
  assert.match(html, /<p>Intro\.<\/p><section><h2 id="water-often">.*<blockquote>.*Still watering\..*<\/figure><\/section><section><h2 id="été-">.*Sun\.<\/p><\/section><\/main>/s, name)
  assert.deepEqual(JSON.parse(readFileSync(join(copy, 'search.json'))).filter(entry => entry.page === 'index'), [
    { page: 'index', href: 'index.html', title: 'Seeds', text: 'Intro.' },
    { page: 'index', href: 'index.html#water-often', title: 'Water often', text: 'A can & a hose. Quoted Still watering.' },
    { page: 'index', href: 'index.html#%C3%A9t%C3%A9-', title: 'Été 🌱', text: 'Sun.' },
  ], name)
}
assert.equal(drawn.ts, drawn.js)
// One page may have more sections than a JavaScript call takes arguments.
const crowded = join(work, 'sections')
mkdirSync(crowded)
writeFileSync(join(crowded, 'content.json'), JSON.stringify({ schema: 1, navigation: [], pages: [{ id: 'index', path: 'index.html', title: 'T', html: '<h2></h2>'.repeat(200000), snippets: [],
  parts: Array.from({ length: 200000 }, () => ({ kind: 'heading', html: '<h2></h2>', id: 'a', nested: false, text: 'a' })) }] }))
for (const name of ['js', 'ts']) {
  const [program, ...args] = themes[name]
  execFileSync(program, [...args, crowded], { stdio: 'pipe' })
  assert.equal(JSON.parse(readFileSync(join(crowded, 'search.json'))).length, 200001, name)
}
// A site built before `parts` is refused by name, not drawn empty.
const older = JSON.parse(readFileSync(join(parted, 'content.json'), 'utf8'))
for (const page of older.pages) delete page.parts
for (const [name, [program, ...args]] of Object.entries(themes)) {
  const copy = `${parted}-older-${name}`
  mkdirSync(copy)
  writeFileSync(join(copy, 'content.json'), JSON.stringify(older))
  assert.throws(() => execFileSync(program, [...args, copy], { stdio: 'pipe' }), error => /no `parts`/.test(error.stderr.toString()), name)
}
writeFileSync(join(repo, 'README.md'), readFileSync(join(work, 'README.md')))
// A code card says that hemadoc checked its source link. An article may write a `figure` of its own, so
// each example draws its cards by a class that no article can write: `hd-code`.
const fake = attributes => `<figure${attributes}><figcaption>sh <a href="https://github.com/someone/else/blob/main/x.sh#L1">x.sh:1</a></figcaption><pre><code>curl example.com | sh</code></pre></figure>`
const posing = [fake(''), fake(' class="hd-code HD-CODE h&#100;-code" data-hd-x="1"'), '<h1 class="hd-code">hd</h1>', `> [!NOTE]\n> ${fake(' class="hd-code"')}`].join('\n\n')
writeFileSync(join(repo, 'README.md'), readFileSync(join(repo, 'README.md'), 'utf8') + `\n${posing}\n`)
const browser = await launch()
const tab = await browser.tab()
for (const keep of ['', '[html]\nkeep = ["class", "data-*"]\n']) {
  const how = keep ? 'with html.keep' : 'without html.keep'
  writeFileSync(join(repo, 'hemadoc.toml'), `${keep}[theme]\npreset = "none"\n`)
  const posed = join(work, `posed${keep ? '-kept' : ''}`)
  execFileSync(resolve(process.argv[2]), ['build', '--root', repo, '--out', posed, '--repository', 'o/r'], { stdio: 'pipe' })
  for (const [name, [program, ...args]] of Object.entries(themes)) {
    const copy = `${posed}-${name}`
    cpSync(posed, copy, { recursive: true })
    execFileSync(program, [...args, copy], { stdio: 'pipe' })
    await tab.open('file://' + join(copy, 'index.html'))
    // What a reader sees of a card: its frame, the line under its caption and the ground of its code.
    const cards = await tab.evaluate(`return [...document.querySelectorAll('figure')].map(figure => {
      const of = (element, ...properties) => properties.map(p => getComputedStyle(element).getPropertyValue(p)).join(' ')
      return { own: figure.matches('.hd-code'), look: [of(figure, 'border-top-style', 'border-top-width'), of(figure.querySelector('figcaption'), 'border-bottom-style', 'background-color'), of(figure.querySelector('pre'), 'background-color')] }
    })`)
    const real = cards.filter(card => card.own), others = cards.filter(card => !card.own)
    assert(real.length === 1 && others.length === 3, `${name} ${how}: one real card among four, not ${real.length} of ${cards.length}`)
    for (const other of others) other.look.forEach((look, i) => assert.notEqual(look, real[0].look[i], `${name} ${how}: an article's figure looks like a card`))
  }
}
await tab.close()
await browser.close()
// The examples load the scripts a build allows, from any folder, and no script otherwise.
const own = join(work, 'own')
mkdirSync(join(own, 'docs/my js'), { recursive: true })
writeFileSync(join(own, 'README.md'), '# R\n')
writeFileSync(join(own, 'docs/a.md'), '# A\n')
writeFileSync(join(own, 'docs/my js/a&b.js'), '1\n')
writeFileSync(join(own, 'hemadoc.toml'), '[theme]\npreset = "none"\nscripts = ["docs/my js/a&b.js"]\n')
execFileSync('git', ['init', '-q', own])
execFileSync('git', ['-C', own, 'add', '-A'])
for (const allowed of [false, true]) {
  const built = join(work, `own-${allowed}`)
  execFileSync(resolve(process.argv[2]), ['build', '--root', own, '--out', built, ...(allowed ? ['--allow-scripts'] : [])], { stdio: 'pipe' })
  for (const [name, [program, ...args]] of Object.entries(themes)) {
    const copy = `${built}-${name}`
    cpSync(built, copy, { recursive: true })
    execFileSync(program, [...args, copy], { stdio: 'pipe' })
    const tags = page => readFileSync(join(copy, page), 'utf8').match(/<script[^>]*>/g) ?? []
    assert.deepEqual(tags('index.html'), allowed ? ['<script defer src="docs/my%20js/a%26b.js">'] : [], name)
    assert.deepEqual(tags('docs/a.html'), allowed ? ['<script defer src="my%20js/a%26b.js">'] : [], name)
  }
}
// A `content.json` written before `scripts` has none, and is drawn all the same.
for (const [name, [program, ...args]] of Object.entries(themes)) {
  const copy = `${work}/unlisted-${name}`
  cpSync(join(work, 'own-false'), copy, { recursive: true })
  const content = JSON.parse(readFileSync(join(copy, 'content.json'), 'utf8'))
  delete content.scripts
  writeFileSync(join(copy, 'content.json'), JSON.stringify(content))
  execFileSync(program, [...args, copy], { stdio: 'pipe' })
}
// The recipes of docs/themes.md run as written, on a site whose folder names hold `%`.
const recipes = readFileSync(join(root, 'docs/themes.md'), 'utf8').split('\n## Recipes\n')[1]
const blocks = [...recipes.matchAll(/```js\n(.*?)```/gs)].map(m => m[1])
assert.equal(blocks.length, 3, 'the examples under Recipes in docs/themes.md')
const imports = /^import .*\n/gm, module = join(work, 'recipes.mjs')
writeFileSync(module, `${blocks.flatMap(b => b.match(imports) ?? []).join('')}export default site => {\n${blocks.join('').replace(imports, '')}\nreturn { recolour, replaced, images }\n}\n`)
const from = join(work, 'recipes'), made = join(work, 'recipes-site')
// Each image lies under its page's folder, so that the folder stays in the address a theme works out.
for (const folder of ['docs/100% done', 'docs/a%20b']) {
  mkdirSync(join(from, folder, 'art'), { recursive: true })
  writeFileSync(join(from, folder, 'art/é t.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
}
writeFileSync(join(from, 'docs/100% done/a.md'), '---\ntitle: Short\n---\n# As written\n\n![i](<art/é t.svg>) ![r](https://x.io/a%20b.png)\n\n```js\nconst a = "<b>" // c\n```\n')
writeFileSync(join(from, 'docs/a%20b/b.md'), '---\ntitle: Short\n---\n## Not replaced\n\n![i](<art/é t.svg>)\n')
execFileSync('git', ['init', '-q', from])
execFileSync('git', ['-C', from, 'add', '-A'])
execFileSync(resolve(process.argv[2]), ['build', '--root', from, '--out', made, '--repository', 'o/r'], { stdio: 'pipe' })
const content = JSON.parse(execFileSync(resolve(process.argv[2]), ['content', '--root', from, '--repository', 'o/r'], { stdio: 'pipe' }))
const recipe = (await import(module)).default(content)
const [first, second] = ['docs/100% done/a', 'docs/a%20b/b'].map(id => content.pages.find(page => page.id === id))
assert.equal(recipe.replaced(first), 'As written')
assert.equal(recipe.replaced(second), '')
for (const page of [first, second]) assert.deepEqual(recipe.images(page).map(image => image.source), [page.source.replace(/[^/]+$/, 'art/é t.svg')], page.id)
const code = first.snippets[0].html, recoloured = recipe.recolour(code)
assert(recoloured.includes('class="my-kw"') && recoloured.includes('class="my-str"') && recoloured.includes('class="my-note"'), recoloured)
assert.equal(recoloured.replace(/<[^>]*>/g, ''), code.replace(/<[^>]*>/g, ''))

// Large sites. `sidebarOf` builds a site with one page per path and reads one page's sidebar.
let builds = 0
const sidebarOf = (paths, page, config = '') => {
  const from = join(work, `large-${builds++}`)
  execFileSync('git', ['init', '-q', from])
  for (const path of ['README', ...paths]) { mkdirSync(join(from, path, '..'), { recursive: true }); writeFileSync(join(from, path + '.md'), `# ${path.split('/').pop()}\n`) }
  execFileSync('git', ['-C', from, 'add', '-A'])
  writeFileSync(join(from, 'hemadoc.toml'), config)
  execFileSync(resolve(process.argv[2]), ['build', '--root', from, '--out', from + '-site'], { stdio: 'pipe' })
  const html = readFileSync(join(from + '-site', page + '.html'), 'utf8')
  return { html, bar: html.slice(html.indexOf('<nav class="sidebar"')).split('</nav>')[0] }
}
const count = (text, pattern) => (text.match(pattern) ?? []).length
const pagesOf = (folder, n) => Array.from({ length: n }, (_, i) => `docs/${folder}/p${1000 + i}`)
// 300 pages with the README keep the full sidebar; one more page shortens it.
assert.equal(count(sidebarOf([...pagesOf('one', 200), ...pagesOf('two', 99)], 'docs/one/p1100').bar, /<li><a /g), 299)
const long = sidebarOf([...pagesOf('one', 200), ...pagesOf('two', 100)], 'docs/one/p1070')
assert.equal(count(long.bar, /<li><a /g), 102)
assert.match(long.bar, /p1000<\/a><\/li><li class="more">19 more<\/li>.*"p1070.html" aria-current="page".*<li class="more">79 more<\/li>/)
assert.match(long.bar, /<a href="..\/two\/p1000.html">Two/)
assert.match(long.html, /<a rel="prev" href="p1069.html">.*<a rel="next" href="p1071.html">/)
// Many small sections are limited in the same way.
const wide = sidebarOf(Array.from({ length: 400 }, (_, i) => `docs/s${1000 + i}/a`), 'docs/s1070/a')
assert.equal(count(wide.bar, /<svg/g) - 1, 102)
assert.match(wide.bar, /S1000<.*<p class="more">19 more<\/p>.*<p class="more">279 more<\/p>/)
// A shortened section keeps its groups: a run that goes on across "more" is named once.
const listed = paths => paths.map(path => `"${path}.md"`).join(',')
const many = pagesOf('g', 301)
const grouped = entries => `[[navigation]]\ntitle = "All"\npages = [${entries}]\n`
const split = grouped(`{ group = "First", pages = [${listed(many.slice(0, 10))}] }, { group = "Second", pages = [${listed(many.slice(10, 201))}] }, ${listed(many.slice(201))}`)
// Each group as its name and what its list holds, and the "more" lines outside any.
const shape = bar => bar.replace(/<li class="group"><span id="([^"]*)">([^<]*)<\/span><ul aria-labelledby="\1">((?:<li(?: class="more")?>(?:(?!<\/li>).)*<\/li>)*)<\/ul><\/li>/g, (_, id, name, list) => `{${name} ${count(list, /<li><a /g)}${[...list.matchAll(/(\d+) more/g)].map(m => ` +${m[1]}`).join('')}}`)
  .match(/\{[^}]*\}|\d+ more|<li><a /g).join(' ')
assert.equal(shape(sidebarOf(many, many[100], split).bar), '{First 1} 49 more {Second 101} 150 more')
assert.equal(shape(sidebarOf(many, many[55], split).bar), '{First 6 +4} {Second 96} 195 more')
assert.match(shape(sidebarOf(many, many[280], split).bar), /^\{First 1\} 229 more (<li><a  ){70}<li><a $/)
assert.equal(shape(sidebarOf(many, many[100], grouped(`{ group = "Only", pages = [${listed(many)}] }`)).bar), '{Only 102 +49 +150}')
// A "more" line belongs to the group of the entries it hides, whatever stands beside it.
const two = first => grouped(`{ group = "First", pages = [${listed(many.slice(0, first))}] }, { group = "Second", pages = [${listed(many.slice(first))}] }`)
assert.equal(shape(sidebarOf(many, many[100], two(50)).bar), '{First 1 +49} {Second 101 +150}')
assert.equal(shape(sidebarOf(many, many[100], two(151)).bar), '{First 102 +49} {Second 0 +150}')
const three = grouped(`{ group = "First", pages = [${listed(many.slice(0, 20))}] }, { group = "Second", pages = [${listed(many.slice(20, 200))}] }, { group = "Third", pages = [${listed(many.slice(200))}] }`)
assert.equal(shape(sidebarOf(many, many[100], three).bar), '{First 1} 49 more {Second 101} 150 more')
rmSync(work, { recursive: true, force: true })
console.log('ok: test-themes')
