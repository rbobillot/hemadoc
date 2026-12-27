#!/usr/bin/env bun
// The playgrounds in hemadoc's own docs, built as .github/workflows/docs.yml does.
// Usage: scripts/test-playground.mjs BINARY, after scripts/playground.
import './stop-on-error.mjs'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './browser.mjs'

const binary = resolve(process.argv[2]), root = fileURLToPath(new URL('..', import.meta.url))
const work = mkdtempSync(join(tmpdir(), 'hemadoc-playground-')), repo = join(work, 'repo'), site = join(work, 'site')
const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-C', ...args], { encoding: 'utf8' })
const made = ['playground/config.wasm', 'playground/pond.js']
const put = path => { mkdirSync(join(repo, dirname(path)), { recursive: true }); copyFileSync(join(root, path), join(repo, path)) }
for (const path of git(root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean)) if (!/^\.(claude|cursor)/.test(path)) put(path)
execFileSync('git', ['init', '-q', repo])
git(repo, 'add', '-A')
git(repo, 'commit', '-qm', 'first')
made.forEach(put)
git(repo, 'add', '-f', ...made)
execFileSync(binary, ['build', '--root', repo, '--out', site, '--repository', 'rbobillot/hemadoc', '--strict', '--allow-scripts'], { stdio: 'pipe' })

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }
const server = createServer((request, response) => {
  let body
  try { body = readFileSync(join(site, new URL(request.url, 'http://x').pathname)) } catch { return response.writeHead(404).end() }
  response.writeHead(200, { 'content-type': types[extname(request.url)] ?? 'application/octet-stream' }).end(body)
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const browser = await launch(), tab = await browser.tab()
const open = page => tab.open(`http://127.0.0.1:${server.address().port}/${page}`)
const failures = []
let checks = 0
const area = `document.querySelector('.hd-play textarea')`
const seen = `(document.querySelector('.hd-play-report')?.innerText ?? 'no editor')`
const type = text => tab.evaluate(`const area = ${area}; area.value = ${JSON.stringify(text)}; area.dispatchEvent(new Event('input'))`)
// `under` is the underlined text, and `fixed` the whole text after a press on Fix.
const expect = async (what, { says, under = '', fixed }) => {
  checks++
  const now = `[${seen}.includes(${JSON.stringify(says)}), [...document.querySelectorAll('.hd-play-editor .hd-play-error')].map(one => one.textContent).join(''), !!document.querySelector('.hd-play-fix')]`
  const want = JSON.stringify([true, under, fixed !== undefined]), end = Date.now() + 15_000
  let got
  do {
    got = await tab.evaluate(`return JSON.stringify(${now})`)
    if (got === want) break
    await new Promise(done => setTimeout(done, 50))
  } while (Date.now() < end)
  if (got !== want) return failures.push(`${what}: ${got} for ${want}, says ${await tab.evaluate(`return ${seen}`)}`)
  if (fixed === undefined) return
  await tab.evaluate(`document.querySelector('.hd-play-fix').scrollIntoView({ block: 'center' })`)
  await tab.click('.hd-play-fix')
  const after = await tab.evaluate(`return ${area}.value`)
  if (after !== fixed) failures.push(`${what}: Fix gave ${JSON.stringify(after)}`)
}

await open('docs/configuration.html')
await expect('the example of the page', { says: 'No problem found.' })
for (const [text, want] of [
  ['titel = "Pump"', { says: 'line 1: unknown key `titel`', under: 'titel', fixed: 'title = "Pump"' }],
  ['# é😀\n[theme]\npallete = "violet"', { says: 'line 3: unknown theme option `pallete`', under: 'pallete', fixed: '# é😀\n[theme]\npalette = "violet"' }],
  ['[theme]\npreset = "grov"', { says: 'line 2: unknown theme preset `grov`', under: 'grov', fixed: '[theme]\npreset = "grove"' }],
  ['[slots]\nbaner = "a.md"', { says: 'line 2: unknown key `slots.baner`', under: 'baner', fixed: '[slots]\nbanner = "a.md"' }],
  ['[qwertyuiop]\na = 1', { says: 'line 1: unknown key `qwertyuiop`', under: 'qwertyuiop' }],
  ['[plugins]\ntabs = 1', { says: 'line 2: `plugins.tabs` must be true or false', under: 'tabs' }],
  ['title = "a"\ntitle = "b"', { says: 'line 2: duplicate key', under: 'title = "b"' }],
  // Which of the two lists is wrong is not known, so no place is better than a wrong one.
  ['[[navigation]]\ntitle = "A"\npages = []\n[[navigation]]\ntitle = "B"\npages = 1', { says: 'Error: `navigation.pages` must be a list' }],
  // A Fix is a name that hemadoc takes, never another word of the message.
  ['[theme]\ndark = true', { says: 'unknown theme option `dark`', under: 'dark' }],
  ['[theme]\npalette = "x"', { says: 'unknown palette `x`', under: 'x' }],
  ['[theme]\npalette = "embre"', { says: 'unknown palette `embre`', under: 'embre', fixed: '[theme]\npalette = "ember"' }],
  // The same word in a text, a comment or another key is not the mistake.
  ['description = """\ntitel = one\n"""\ntitel = "x"', { says: 'line 4: unknown key `titel`', under: 'titel', fixed: 'description = """\ntitel = one\n"""\ntitle = "x"' }],
  ['title = "grov"\n[theme] # preset = "grov"\npreset = "grov"', { says: 'line 3: unknown theme preset', under: 'grov', fixed: 'title = "grov"\n[theme] # preset = "grov"\npreset = "grove"' }],
  ["title = 'a # b'\n[theme]\nlanding = 'heroo'", { says: 'line 3: unknown landing `heroo`', under: 'heroo', fixed: "title = 'a # b'\n[theme]\nlanding = 'hero'" }],
  ['description = """\n\\"""\ntitel = one\n"""\ntitel = "x"', { says: 'line 5: unknown key `titel`', under: 'titel', fixed: 'description = """\n\\"""\ntitel = one\n"""\ntitle = "x"' }],
  ['# a\u2028titel = 1\ntitel = 2', { says: 'line 2: unknown key `titel`', under: 'titel', fixed: '# a\u2028titel = 1\ntitle = 2' }],
  ['[[navigation]]\ntitle = "A"\npages = []\n[[navigation]]\npages = []', { says: 'Error: `navigation.title` is required' }],
  ['[[navigation]]\ntitle = ""\npages = []', { says: 'line 2: `navigation.title` is required', under: 'title' }],
  ['"titel" = 1', { says: 'Error: unknown key `titel`' }],
  ['[theme]\npreset = "none"\nmine = "yes"', { says: 'No problem found.' }],
  ['', { says: 'No problem found.' }],
]) {
  await type(text)
  await expect(JSON.stringify(text), want)
}
checks++
if (await tab.evaluate(`return !!document.querySelector('.hd-play [type=button]:not([data-do])') && [...document.querySelectorAll('.hd-play button')].some(one => one.textContent === 'Run')`)) failures.push('a Run button for a language whose engine has no run')
await open('examples/playground/index.html')
await expect('the pond beside it has its own engine', { says: 'Unknown command "fil"', under: 'fil', fixed: '# The pond holds 1000 litres.\npond fill --litres 400\npond status' })
checks++
if (tab.problems.length) failures.push(`browser errors: ${tab.problems.join(' / ')}`)

await browser.close()
server.close()
for (const failure of failures) console.error(`FAIL ${failure}`)
if (failures.length) { console.error(`test-playground: ${failures.length} of ${checks} checks failed, in ${work}`); process.exit(1) }
rmSync(work, { recursive: true })
console.log(`ok: test-playground (${checks} checks)`)
