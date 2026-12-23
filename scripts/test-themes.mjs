#!/usr/bin/env node
// The contract is documented, and the example themes work. Usage: scripts/test-themes.mjs BINARY
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

const root = new URL('..', import.meta.url).pathname
const docs = readFileSync(join(root, 'docs/content-json.md'), 'utf8')
const contract = readFileSync(join(root, 'content/content.blood'), 'utf8').split('pub enum DecodeError')[0]
for (const [, field] of contract.matchAll(/^    pub (\w+):/gm)) assert(docs.includes(`\`${field}\``), `docs/content-json.md does not mention ${field}`)
for (const [, name] of readFileSync(join(root, 'core/highlight.blood'), 'utf8').matchAll(/"(?:tok-)?(keyword|string|comment|number|type|function|property|variable|constant|operator|punctuation|addition|deletion|info)"/g)) assert(docs.includes(`\`tok-${name}\``), name)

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
const themes = { js: ['node', join(root, 'examples/js-theme/build.mjs')], ts: ['node', join(root, 'examples/ts-theme/build.ts')], blood: [bloodTheme] }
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
// Large sites. `sidebarOf` builds a site with one page per path and reads one page's sidebar.
let builds = 0
const sidebarOf = (paths, page) => {
  const from = join(work, `large-${builds++}`)
  execFileSync('git', ['init', '-q', from])
  for (const path of ['README', ...paths]) { mkdirSync(join(from, path, '..'), { recursive: true }); writeFileSync(join(from, path + '.md'), `# ${path.split('/').pop()}\n`) }
  execFileSync('git', ['-C', from, 'add', '-A'])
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
rmSync(work, { recursive: true, force: true })
console.log('ok: test-themes')
