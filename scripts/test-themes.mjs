#!/usr/bin/env node
// The contract is documented, and the JavaScript theme works. Usage: scripts/test-themes.mjs BINARY
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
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
execFileSync('node', [join(root, 'examples/js-theme/build.mjs'), site])
const html = readFileSync(join(site, 'index.html'), 'utf8')
assert.match(html, /<h1>A &amp; B<\/h1>/)
assert.match(html, /<figcaption>js <a href="https:\/\/github\.com\/o\/r\/blob\/[0-9a-f]{40}\/a\.js#L1-L3">a\.js:1<\/a>/)
assert(!html.includes('hd-snippet') && html.includes('href="docs/other.html"') && existsSync(join(site, 'docs/other.html')))
// A large site: every page reaches every section, but lists only its own part of one.
const large = join(work, 'large')
execFileSync('git', ['init', '-q', large])
writeFileSync(join(work, 'large/README.md'), '# Large\n\nHi.\n')
for (let i = 0; i < 400; i++) {
  const folder = join(large, 'docs', i < 200 ? 'one' : 'two')
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, `p${i + 1000}.md`), `# Page ${i + 1000}\n`)
}
execFileSync('git', ['-C', large, 'add', '-A'])
execFileSync(resolve(process.argv[2]), ['build', '--root', large, '--out', join(work, 'large-site')], { stdio: 'pipe' })
const middle = readFileSync(join(work, 'large-site/docs/one/p1100.html'), 'utf8')
const sidebar = middle.slice(middle.indexOf('<nav class="sidebar"')).split('</nav>')[0]
assert.match(sidebar, /<a href="p1100.html" aria-current="page">/)
assert.match(sidebar, /<a href="p1000.html">/)
assert.match(sidebar, /<li class="more">49 more<\/li>/)
assert.match(sidebar, /<a href="..\/two\/p1200.html">Two/)
assert.equal(sidebar.match(/<li><a /g).length, 102)
assert.match(middle, /<a rel="prev" href="p1099.html">.*<a rel="next" href="p1101.html">/)
const edge = readFileSync(join(work, 'large-site/docs/two/p1200.html'), 'utf8')
assert.match(edge, /<a rel="prev" href="..\/one\/p1199.html">/)
console.log('ok: test-themes')
