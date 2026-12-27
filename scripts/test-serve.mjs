#!/usr/bin/env bun
// Run `hemadoc serve` like someone editing their docs. Usage: scripts/test-serve.mjs BINARY
import './stop-on-error.mjs'
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { connect } from 'node:net'
import { networkInterfaces, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { launch } from './browser.mjs'

const binary = resolve(process.argv[2])
const work = mkdtempSync(join(tmpdir(), 'hemadoc-serve-'))
let checks = 0
const failures = []
const check = (what, ok, detail = '') => { checks++; if (!ok) failures.push(`${what}${detail ? `: ${detail}` : ''}`) }
// `exit` handlers stop the preview and Chromium, whatever ends this script.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1))
setTimeout(() => { console.error(`test-serve: not done in 180 s\n${failures.join('\n')}`); process.exit(1) }, 180_000).unref()

const repo = join(work, 'repo'), scratch = join(work, 'tmp')
// Saved whole, by a rename: written in place, a file is empty for a moment, and the preview can build
// that. The site then lacks the images it names, and an open page gets 404 for one.
const write = (path, text) => { mkdirSync(join(repo, path, '..'), { recursive: true }); writeFileSync(join(work, 'saving'), text); renameSync(join(work, 'saving'), join(repo, path)) }
const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' } })
const code = 'fn one() {\n    a();\n    b();\n    c();\n}\n'
const config = '[theme]\nlogo = "art/a & b.svg"\n'
mkdirSync(scratch)
write('README.md', `# Demo\n\nFirst text. ![image](art/pixel.png)\n\n\`\`\`rust\n${code}\`\`\`\n\n[guide](docs/guide.md)\n`)
write('docs/guide.md', '# Guide\n\nHow to.\n')
write('src/one.rs', `// old\n${code}`)
write('src/other.rs', '// not quoted\n')
write('art/a & b.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>')
write('art/pixel.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'))
write('hemadoc.toml', config)
writeFileSync(join(work, 'secret.md'), 'TOP-SECRET')
symlinkSync(join(work, 'secret.md'), join(repo, 'docs/leak.md'))
symlinkSync(work, join(repo, 'outside'))
git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'old'); git('tag', 'v1')
write('src/one.rs', code)
git('commit', '-qam', 'x')

const env = { ...process.env, TMPDIR: scratch }
for (const name of ['GITHUB_REPOSITORY', 'GITHUB_REF_TYPE', 'GITHUB_REF_NAME', 'HEMADOC_ALLOW_SCRIPTS']) delete env[name]
const options = ['serve', '--root', repo, '--repository', 'owner/name']
const preview = spawn(binary, [...options, '--port', '0'], { stdio: ['ignore', 'pipe', 'pipe'], env })
process.on('exit', () => preview.kill('SIGKILL'))
const gone = new Promise(done => preview.once('exit', (exit, signal) => done({ exit, signal })))
let out = '', log = ''
preview.stdout.on('data', data => { out += data })
preview.stderr.on('data', data => { log += data })

const until = async (what, condition) => {
  for (let i = 0; i < 100; i++) { const value = await condition(); if (value) return value; await new Promise(done => setTimeout(done, 50)) }
  throw new Error(`waited 5 s for: ${what}\n${out}${log}`)
}
const count = (text, part) => text.split(part).length - 1

try {
  const [, address, port] = await until('the address', () => out.match(/(http:\/\/127\.0\.0\.1:(\d+)\/)/))
  // A build publishes no `content.json` with a preset, and neither does the preview.
  check('no content.json is served', (await fetch(`${address}content.json`)).status === 404)
  // Raw bytes: `fetch` would clean the path and the Host first.
  const send = (text, to = '127.0.0.1') => new Promise((done, fail) => {
    const chunks = [], socket = connect(Number(port), to, () => socket.write(text))
    socket.setTimeout(5000, () => socket.destroy(new Error(`no answer: ${text}`)))
    socket.on('data', data => chunks.push(data)); socket.on('error', fail)
    socket.on('end', () => {
      socket.end()
      const all = Buffer.concat(chunks), cut = all.indexOf('\r\n\r\n')
      done({ status: Number(all.toString('latin1', 9, 12)), head: all.toString('latin1', 0, cut).toLowerCase(), body: all.subarray(cut + 4) })
    })
  })
  const ask = (path, { method = 'GET', host = `127.0.0.1:${port}`, more = '' } = {}) => send(`${method} ${path} HTTP/1.1\r\n${host === null ? '' : `Host: ${host}\r\n`}Connection: close\r\n${more}\r\n`)

  // ---- The preview is the normal build, plus one script element in each page
  const site = join(work, 'site')
  execFileSync(binary, ['build', '--root', repo, '--repository', 'owner/name', '--out', site], { stdio: 'pipe', env })
  const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', md: 'text/markdown; charset=utf-8', txt: 'text/plain; charset=utf-8' }
  const built = readdirSync(site, { recursive: true }).filter(path => statSync(join(site, path)).isFile() && path !== '.hemadoc')
  check('build: made pages', built.includes('index.html') && built.includes('art/a & b.svg'))
  for (const path of built) {
    const { status, head, body } = await ask('/' + encodeURI(path)), want = readFileSync(join(site, path))
    const extra = /<script src="\/hemadoc-assets\/preview\.js" data-site="\d+"><\/script>/g
    check(`${path}: served`, status === 200, status)
    check(`${path}: type`, head.includes(`content-type: ${types[path.split('.').pop()] ?? 'application/octet-stream'}\r\n`), head)
    check(`${path}: guarded`, ['cache-control: no-store', 'cross-origin-resource-policy: same-origin', 'x-content-type-options: nosniff'].every(line => head.includes(line)), head)
    if (path.endsWith('.html')) {
      check(`${path}: one reload script`, body.toString().match(extra)?.length === 1)
      check(`${path}: otherwise the normal page`, body.toString().replace(extra, '') === want.toString())
    } else check(`${path}: the normal file`, body.equals(want))
    check(`${path}: a normal build has no preview script`, !want.includes('preview.js'))
  }
  check('build: writes no preview script', !built.some(path => path.includes('preview')))

  // ---- Requests
  const home = await ask('/')
  check('/ is the index', home.status === 200 && home.body.equals((await ask('/index.html?x=1')).body))
  const only = await ask('/', { method: 'HEAD' })
  check('HEAD: the same head and no body', only.status === 200 && only.body.length === 0 && only.head.includes(`content-length: ${home.body.length}`), only.head)
  check('an unknown path is 404', (await ask('/nope.html')).status === 404)
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) {
    const { status, head } = await ask('/', { method, more: 'Content-Length: 0\r\n' })
    check(`${method} is 405`, status === 405 && head.includes('allow: get, head'), `${status}`)
  }
  check('localhost is served', (await ask('/', { host: `localhost:${port}` })).status === 200)
  for (const host of ['127.0.0.1', 'localhost:1', `[::1]:${port}`, `evil.example:${port}`, `localhost.evil.example:${port}`, `127.0.0.1:${port}.evil.example`, '', null]) {
    const { status, body } = await ask('/', { host })
    check(`Host ${host} is refused`, status >= 400 && !body.includes('First text'), status)
  }
  const twice = await send(`GET / HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nHost: evil.example\r\nConnection: close\r\n\r\n`)
  check('two Hosts are refused', twice.status === 400, twice.status)
  const absolute = await ask(`http://evil.example:${port}/`)
  check('another name in the request line is refused', absolute.status >= 400, absolute.status)
  for (const path of ['/../secret.md', '/docs/../../secret.md', '/%2e%2e/secret.md', '/..%2fsecret.md', '/docs/..%5c..%5csecret.md', '/outside/secret.md', '/docs/leak.md', '/docs/leak.html', '//etc/passwd', '/%2fetc/passwd', '/hemadoc.toml', '/src/one.rs', '/.git/config', '/.hemadoc', '/index.html%00', '/index.html/', '/%', '/%ff', `/${'a'.repeat(4000)}`]) {
    const { status, body } = await ask(path)
    check(`${path.slice(0, 40)} leads nowhere`, (status === 404 || status === 400) && !body.includes('TOP-SECRET'), status)
  }
  const worker = await ask('/hemadoc-assets/preview.js', { more: 'Service-Worker: script\r\n' })
  check('a request for a service worker is refused', worker.status === 403, worker.status)
  check('garbage is refused', (await send('\x00\x01\r\n\r\n')).status === 400)
  // Linux answers on all of 127.x, so a server on every address would answer here too.
  const elsewhere = process.platform === 'linux' ? '127.0.0.2' : Object.values(networkInterfaces()).flat().find(a => a.family === 'IPv4' && !a.internal)?.address
  if (elsewhere) check('only 127.0.0.1 is served', await send('GET / HTTP/1.1\r\n\r\n', elsewhere).then(() => false, () => true))
  else console.log('skipped: only 127.0.0.1 is served (this machine has no other IPv4 address)')
  const second = await new Promise(done => { const child = spawn(binary, [...options, '--revision', 'v1', '--port', port], { stdio: 'pipe', env }); let text = ''; child.stderr.on('data', data => { text += data }); child.on('close', exit => done({ exit, text })); process.on('exit', () => child.kill('SIGKILL')) })
  check('a taken port is an error that says so', second.exit === 1 && second.text.includes(`127.0.0.1:${port}`), second.text)
  // It built the site first. Nothing is uncommitted here: the code differs from the old tag.
  const note = 'Snippets have no source link when'
  check('the note is true for an old revision', second.text.includes(note) && second.text.includes('for example after an edit') && !second.text.includes('get it back'), second.text)

  // ---- Edit with the page open
  const browser = await launch()
  const tab = await browser.tab()
  const shows = text => until(`the page to show ${text}`, () => tab.evaluate(`return document.readyState === 'complete' && document.body.innerText.includes(${JSON.stringify(text)})`).catch(() => false))
  await tab.open(address)
  await tab.evaluate('window.same = true')
  await until('the page to ask again', () => tab.evaluate(`return performance.getEntriesByType('resource').filter(e => e.name.includes('preview.js')).length > 2`))
  check('the page asks with one script element at a time', await tab.evaluate(`return document.querySelectorAll('script[data-site]').length < 2`))

  const edit = (path, change) => write(path, change(readFileSync(join(repo, path), 'utf8')))
  const builds = () => count(out, 'Built ')
  let seen = builds()
  write('src/other.rs', '// still not quoted\n')
  await until('a build after an edit of code', () => builds() > seen)
  await new Promise(done => setTimeout(done, 1200))
  check('a rebuild that changes nothing does not reload the page', await tab.evaluate('return window.same'))

  edit('README.md', text => text.replace('First text.', 'Second text.'))
  await shows('Second text.')
  check('an edit reloads the page', !await tab.evaluate('return window.same'))

  // ---- A broken configuration keeps the last good site
  write('hemadoc.toml', 'titel = "x"\n')
  await until('the error', () => log.includes('titel'))
  check('a failed build says that the old site stays', log.includes('Still serving the last good site.'))
  check('a failed build keeps the old site', (await ask('/')).body.includes('Second text.'))
  write('hemadoc.toml', `title = "Fixed"\n${config}`)
  await shows('Fixed')

  // ---- The words of a reason in the configuration are no uncommitted change
  edit('README.md', text => `${text}\n\`\`\`\nplanned one\nplanned two\nplanned three\n\`\`\`\n`)
  write('hemadoc.toml', `title = "Excused"\n${config}\n[snippets]\nrequire_source = true\n[[unsourced]]\npage = "README.md"\ncontains = "planned two"\nreason = "it differs from revision one"\n`)
  await shows('Excused')
  check('a reason does not bring the note', log.includes('allowed: it differs from revision one') && !log.includes(note), log)
  write('hemadoc.toml', `title = "Fixed"\n${config}`)
  await shows('Fixed')
  const reported = count(log, 'differs from revision')

  // ---- Uncommitted code has no source link, and the preview says so once
  const source = `return !!document.querySelector('.code a[href*="/src/one.rs#L"]')`
  check('committed code has its source link', await tab.evaluate(source))
  check('no note about uncommitted changes yet', !log.includes(note))
  edit('src/one.rs', text => `// moved\n${text}`)
  await until('the link to go', async () => !await tab.evaluate(source).catch(() => true))
  edit('README.md', text => text.replace('Second text.', 'Third text.'))
  await shows('Third text.')
  check('the note comes once', count(log, note) === 1, count(log, note))
  check('the report comes with each build', count(log, 'differs from revision') >= reported + 2)
  write('docs/new.md', '# Brand new\n')
  await new Promise(done => setTimeout(done, 700))
  check('an untracked file is not in the preview', (await ask('/docs/new.html')).status === 404 && (await ask('/docs/new.md')).status === 404 && !(await ask('/llms.txt')).body.includes('Brand'))
  git('add', 'docs/new.md')
  await until('a page added to the index', async () => (await ask('/docs/new.html')).status === 200)
  git('commit', '-qam', 'y')
  await until('the link to return with the commit', () => tab.evaluate(source).catch(() => false))
  // This moves HEAD and leaves the index as it is.
  git('commit', '-q', '--amend', '-m', 'z')
  const head = git('rev-parse', 'HEAD').toString().trim()
  await until('links to the amended commit', () => tab.evaluate(`return document.querySelector('.code a[href*="/src/one.rs#L"]').href.includes('${head}')`).catch(() => false))
  // Saved in place, as some editors do. This page names no file, so a half-written one loses nothing.
  writeFileSync(join(repo, 'docs/new.md'), '# Still new\n')
  await until('an edit of a page added after the start', async () => (await ask('/docs/new.html')).body.includes('Still new'))
  check('the page policy allowed all of it', tab.problems.length === 0, tab.problems.join(' / '))

  // ---- A page that goes away and comes back, and connections that never finish a request
  const back = await browser.tab()
  const reads = text => until(`the page to show ${text}`, () => back.evaluate(`return document.readyState === 'complete' && document.body.innerText.includes(${JSON.stringify(text)})`).catch(() => false))
  await back.open(`${address}docs/new.html`)
  git('rm', '-q', '--cached', 'docs/new.md')
  await reads('Not found')
  await back.evaluate('window.same = true')
  const lost = await ask('/gone.html?gone')
  check('a 404 is a guarded page that repeats nothing', lost.status === 404 && lost.head.includes('content-type: text/html') && lost.head.includes('cross-origin-resource-policy: same-origin') && !lost.body.includes('gone'), lost.head)
  // Until it is full: a connection that is just closing keeps its place for a moment, then frees it.
  const open = [], answers = () => ask('/').then(({ status }) => status === 200, () => false)
  await until('open connections to block the preview', async () => {
    open.push(...await Promise.all(Array.from({ length: 64 }, () => new Promise(done => { const socket = connect(Number(port), '127.0.0.1', () => { socket.write('GET / HTTP/1.1\r\n'); done(socket) }); socket.on('error', () => done(socket)) }))))
    return !await answers()
  })
  await until('an answer after half-open connections', answers)
  for (const socket of open) socket.destroy()
  check('Not found does not reload in a loop', await back.evaluate('return window.same'))
  git('add', 'docs/new.md')
  await reads('Still new')

  // ---- Another website open in the same browser
  const other = createServer((_, response) => { response.setHeader('content-type', 'text/html'); response.end('<!doctype html><title>other</title>') })
  await new Promise(done => other.listen(0, '127.0.0.1', done))
  const stranger = await browser.tab()
  await stranger.open(`http://127.0.0.1:${other.address().port}/`)
  const load = `const s = document.createElement('script'); return new Promise(done => { s.onload = () => done('loaded'); s.onerror = () => done('blocked'); s.src = `
  // The same machine is the same site but another origin, which is the harder case.
  check('another website cannot load the search index', await stranger.evaluate(`${load}'${address}hemadoc-assets/search.js'; document.head.append(s) })`) === 'blocked')
  other.close(); other.closeAllConnections()

  // ---- A script of the repository is served only with `--allow-scripts`
  const before = readFileSync(join(repo, 'hemadoc.toml'), 'utf8')
  write('site/own.js', 'document.title = "own"\n')
  write('hemadoc.toml', `${before}scripts = ["site/own.js"]\n[content]\npublish = true\n`)
  git('add', 'site/own.js')
  for (const allowed of [false, true]) {
    const other = spawn(binary, [...options, '--port', '0', ...(allowed ? ['--allow-scripts'] : [])], { stdio: ['ignore', 'pipe', 'pipe'], env })
    process.on('exit', () => other.kill('SIGKILL'))
    let text = '', report = ''
    other.stdout.on('data', data => { text += data }); other.stderr.on('data', data => { report += data })
    const [, at] = await until('another preview', () => text.match(/(http:\/\/127\.0\.0\.1:\d+\/)/))
    const script = await fetch(`${at}site/own.js`), home = await (await fetch(at)).text(), content = await (await fetch(`${at}content.json`)).json()
    const how = allowed ? 'serve --allow-scripts' : 'serve'
    check(`${how}: the script file`, script.status === (allowed ? 200 : 404), `${script.status}`)
    check(`${how}: the script element`, home.includes('<script defer src="site/own.js">') === allowed, home.slice(0, 900))
    check(`${how}: the list in content.json`, content.scripts.join() === (allowed ? 'site/own.js' : ''), `${content.scripts}`)
    check(`${how}: the report`, report.includes('script-not-allowed') === !allowed, report)
    other.kill('SIGKILL')
    await new Promise(done => other.once('exit', done))
  }
  write('hemadoc.toml', before)
  git('rm', '-qf', 'site/own.js')

  // ---- An edit of a file of the project's own plugin builds again
  write('p/time/plugin.js', 'first()\n')
  write('p/time/plugin.css', '.first {}\n')
  write('docs/timed.md', '# Timed\n\n<div data-time>\n\nx\n\n</div>\n')
  write('hemadoc.toml', `${before}[plugins]\ntime = "p/time"\n`)
  git('add', 'p', 'docs/timed.md')
  const plugged = spawn(binary, [...options, '--port', '0', '--allow-scripts'], { stdio: ['ignore', 'pipe', 'pipe'], env })
  process.on('exit', () => plugged.kill('SIGKILL'))
  let pluggedOut = '', pluggedLog = ''
  plugged.stdout.on('data', data => { pluggedOut += data })
  plugged.stderr.on('data', data => { pluggedLog += data })
  const [, served] = await until('the preview with a plugin', () => pluggedOut.match(/(http:\/\/127\.0\.0\.1:\d+\/)/))
  const holds = (path, text) => until(`${path} to hold ${text}`, async () => (await (await fetch(`${served}${path}`)).text()).includes(text))
  await holds('docs/timed.html', '<script defer src="../p/time/plugin.js">')
  for (const [file, text] of [['p/time/plugin.js', 'second()'], ['p/time/plugin.css', '.second {}']]) {
    await holds(file, 'first')
    write(file, `${text}\n`)
    await holds(file, text)
    check(`an edit of ${file} builds again`, true)
  }
  // A style that is not tracked stops the build, so its coming and going are changes too.
  unlinkSync(join(repo, 'p/time/plugin.css'))
  git('rm', '-q', '--cached', 'p/time/plugin.css')
  await holds('docs/timed.html', '<script defer src="../p/time/plugin.js">')
  await until('a page without the style', async () => !(await (await fetch(`${served}docs/timed.html`)).text()).includes('plugin.css'))
  await new Promise(done => setTimeout(done, 1200))
  write('p/time/plugin.css', '.untracked {}\n')
  await until('the error about an untracked style', () => pluggedLog.includes('`p/time/plugin.css` is not a tracked file'))
  check('an untracked style that appears builds again', true)
  const counted = count(pluggedOut, 'Built ')
  unlinkSync(join(repo, 'p/time/plugin.css'))
  await until('a build after the style is gone', () => count(pluggedOut, 'Built ') > counted)
  check('an untracked style that goes away builds again', true)
  plugged.kill('SIGKILL')
  write('hemadoc.toml', before)
  git('rm', '-qrf', 'p', 'docs/timed.md')

  // ---- A file of `[slots]` is no page, and an edit of it builds again
  write('parts/banner.md', 'First banner.\n')
  git('add', 'parts/banner.md')
  write('hemadoc.toml', `${before}[slots]\nbanner = "parts/banner.md"\n`)
  await shows('First banner.')
  write('parts/banner.md', 'Second banner.\n')
  await shows('Second banner.')
  write('hemadoc.toml', before)
  git('rm', '-qf', 'parts/banner.md')

  // ---- A link followed during a slow build
  const slow = join(work, 'slow'), begun = join(work, 'begun')
  const third = spawn(binary, [...options, '--port', '0', '--theme', `f() { if [ -e "${slow}" ]; then touch "${begun}"; sleep 2; fi; }; f`], { stdio: ['ignore', 'pipe', 'ignore'], env })
  process.on('exit', () => third.kill('SIGKILL'))
  let printed = ''
  third.stdout.on('data', data => { printed += data })
  const [slowly] = await until('the slow preview', () => printed.match(/http:\/\/127\.0\.0\.1:\d+\//))
  const follower = await browser.tab()
  const at = text => until(`the page to show ${text}`, () => follower.evaluate(`return document.readyState === 'complete' && document.body.innerText.includes(${JSON.stringify(text)}) && location.pathname`).catch(() => false))
  await follower.open(slowly)
  const asked = () => follower.evaluate(`return performance.getEntriesByType('resource').filter(e => e.name.includes('preview.js')).length > 2`)
  await until('the page to ask again', asked)
  writeFileSync(slow, '')
  edit('docs/guide.md', text => text.replace('How to.', 'Newer.'))
  await until('the slow build', () => existsSync(begun))
  await follower.click('main a[href$="guide.html"]')
  await until('the slow build to end', () => count(printed, 'Built ') === 2)
  // Longer than the page waits before it asks again.
  await new Promise(done => setTimeout(done, 1200))
  check('a link followed during a slow build opens', await at('Newer.').catch(() => '') === '/docs/guide.html', await follower.evaluate('return location.href'))
  await until('the page to ask again', asked)
  await follower.evaluate(`dispatchEvent(new Event('beforeunload'))`)
  edit('docs/guide.md', text => text.replace('Newer.', 'Newest.'))
  check('a page that was not left after all reloads', await at('Newest.').catch(() => '') === '/docs/guide.html')
  third.kill('SIGKILL')
  await new Promise(done => third.once('exit', done))
  git('add', 'docs/guide.md')

  // ---- Stop it
  const started = Date.now()
  preview.kill('SIGINT')
  const { exit, signal } = await Promise.race([gone, new Promise(done => setTimeout(done, 3000, { exit: 'still running' }))])
  check('Ctrl+C stops it at once', Date.now() - started < 1000 && (exit === 0 || signal === 'SIGINT'), `${exit} ${signal}`)
  check('the port is free again', await send('GET / HTTP/1.1\r\n\r\n').then(() => false, () => true))
  await browser.close()
  check('nothing is left in the temporary folder', readdirSync(scratch).length === 0, readdirSync(scratch).join(' '))
  git('commit', '-qm', 'done')
  const left = git('status', '--porcelain', '--ignored').toString()
  check('nothing was written to the repository', left === '', left)
  check('no traps', !/blood (trap|failure)/.test(log + out), log)
} catch (error) { failures.push(error.stack) }

if (failures.length) { console.error(`test-serve: ${failures.length} of ${checks} checks failed in ${work}\n${failures.join('\n')}`); process.exit(1) }
rmSync(work, { recursive: true, force: true })
console.log(`ok: test-serve (${checks} checks)`)
process.exit(0)
