#!/usr/bin/env node
// Run `hemadoc preview FOLDER` on sites that hemadoc did not build. Usage: scripts/test-preview.mjs BINARY
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { connect } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { launch } from './browser.mjs'

const binary = resolve(process.argv[2])
const work = mkdtempSync(join(tmpdir(), 'hemadoc-preview-'))
let checks = 0
const failures = []
const check = (what, ok, detail = '') => { checks++; if (!ok) failures.push(`${what}${detail ? `: ${detail}` : ''}`) }
// `exit` handlers stop the previews and Chromium, whatever ends this script.
process.setMaxListeners(0)
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1))
setTimeout(() => { console.error(`test-preview: not done in 180 s\n${failures.join('\n')}`); process.exit(1) }, 180_000).unref()

// Saved whole, by a rename.
const write = (path, text) => { mkdirSync(join(path, '..'), { recursive: true }); writeFileSync(join(work, 'saving'), text); renameSync(join(work, 'saving'), path) }
const sleep = ms => new Promise(done => setTimeout(done, ms))
const count = (text, part) => text.split(part).length - 1
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' }
const git = (repo, ...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { env })
// Everything about each entry that a write would change. A pipe is not opened.
const snapshot = root => readdirSync(root, { recursive: true }).sort().map(path => { const s = lstatSync(join(root, path)); return `${path} ${s.mode} ${s.size} ${s.mtimeMs} ${s.ctimeMs} ${s.isFile() ? readFileSync(join(root, path), 'base64') : ''}` }).join('\n')

// One preview, ready to answer.
async function start(args, cwd = work) {
  const child = spawn(binary, ['preview', ...args, '--port', '0'], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
  process.on('exit', () => child.kill('SIGKILL'))
  const run = { out: '', log: '' }
  child.stdout.on('data', data => { run.out += data }); child.stderr.on('data', data => { run.log += data })
  run.until = async (what, condition) => {
    for (let i = 0; i < 200; i++) { const value = await condition(); if (value) return value; await sleep(50) }
    throw new Error(`waited 10 s for: ${what}\n${run.out}${run.log}`)
  }
  const [, address, port, base] = await run.until('the address', () => run.out.match(/(http:\/\/127\.0\.0\.1:(\d+)(\/\S*))/))
  Object.assign(run, { address, port, base })
  // Raw bytes: `fetch` would clean the path and the Host first.
  run.ask = (path, host = `127.0.0.1:${port}`) => new Promise((done, fail) => {
    const chunks = [], socket = connect(Number(port), '127.0.0.1', () => socket.write(`GET ${path} HTTP/1.1\r\nHost: ${host}\r\nConnection: close\r\n\r\n`))
    socket.setTimeout(5000, () => socket.destroy(new Error(`no answer: ${path}`)))
    socket.on('data', data => chunks.push(data)); socket.on('error', fail)
    socket.on('end', () => {
      socket.end()
      const all = Buffer.concat(chunks).toString(), cut = all.indexOf('\r\n\r\n')
      const head = all.slice(0, cut)
      done({ status: Number(all.slice(9, 12)), head: head.toLowerCase(), location: head.match(/^location: (.*?)\r?$/im)?.[1], body: all.slice(cut + 4) })
    })
  })
  run.shows = (path, text) => run.until(`${path} to hold ${text}`, async () => (await run.ask(path)).body.includes(text))
  run.stop = async () => { const gone = new Promise(done => child.once('exit', done)); child.kill('SIGINT'); await gone }
  return run
}
// A command line that must end by itself.
const refused = (args, cwd = work) => spawnSync(binary, ['preview', ...args], { cwd, env, encoding: 'utf8', timeout: 20_000 })

try {
  // ---- A site written by hand, with traps in it
  const site = join(work, 'site')
  write(join(site, 'index.html'), '<!doctype html><title>Home</title><h1>Bluebird</h1>')
  write(join(site, 'guide.html'), '<h1>The guide</h1>')
  write(join(site, 'docs/index.html'), '<h1>The docs</h1>')
  write(join(site, '404.html'), '<h1>Nothing here, says Bluebird</h1>')
  write(join(site, 'style.css'), 'h1{color:red}')
  write(join(site, '.git/config'), 'TOP-SECRET')
  write(join(site, 'docs/.env'), 'TOP-SECRET')
  write(join(work, 'outside/secret.txt'), 'TOP-SECRET')
  symlinkSync(join(work, 'outside/secret.txt'), join(site, 'leak.txt'))
  symlinkSync(join(work, 'outside'), join(site, 'away'))
  execFileSync('mkfifo', [join(site, 'pipe')])
  const before = snapshot(site)
  let preview = await start([site])
  check('the files are counted', preview.out.includes('Loaded 5 files.'), preview.out)
  const home = await preview.ask('/')
  check('/ is the index', home.status === 200 && home.body.includes('Bluebird'), home.body)
  check('a page reloads itself', count(home.body, '/hemadoc-assets/preview.js') === 1, home.body)
  check('guarded', ['cache-control: no-store', 'cross-origin-resource-policy: same-origin', 'x-content-type-options: nosniff'].every(line => home.head.includes(line)), home.head)
  check('/guide finds guide.html', (await preview.ask('/guide')).body.includes('The guide'))
  const moved = await preview.ask('/docs')
  check('/docs goes to /docs/', moved.status === 301 && moved.location === '/docs/', `${moved.status} ${moved.location}`)
  check('/docs/ is its index', (await preview.ask('/docs/')).body.includes('The docs'))
  const lost = await preview.ask('/nope')
  check("a missing page shows the site's own 404.html", lost.status === 404 && lost.body.includes('says Bluebird') && lost.body.includes('preview.js'), lost.body)
  for (const path of ['/leak.txt', '/away/secret.txt', '/away', '/pipe', '/.git/config', '/%2egit/config', '/.git', '/docs/.env', '/docs/%2Eenv', '/../outside/secret.txt', '/%2e%2e/outside/secret.txt', '/..%2foutside%2fsecret.txt', '/docs/..%5c..%5coutside']) {
    const { status, body } = await preview.ask(path)
    check(`${path} leads nowhere`, status === 404 && !body.includes('TOP-SECRET'), `${status}`)
  }
  check('links and pipes are named', ['leak.txt', 'away', 'pipe'].every(name => preview.log.includes(`\`${name}\` is a link or a special file`)), preview.log)
  for (const path of ['//evil.example/..', '//evil.example', '/%2F%2Fevil.example', '//docs', '/%5Cdocs', '/%2e%2e/docs', '/docs/..']) {
    const { status, location } = await preview.ask(path)
    check(`${path} redirects nowhere`, status === 404 && location === undefined, `${status} ${location}`)
  }
  const foreign = await preview.ask('/', `evil.example:${preview.port}`)
  check('a foreign Host is refused', foreign.status === 403 && !foreign.body.includes('Bluebird'), foreign.status)
  check('nothing in the folder was modified', snapshot(site) === before)

  // ---- A change shows once the folder stands still
  const browser = await launch()
  const tab = await browser.tab()
  const reads = text => preview.until(`the page to show ${text}`, () => tab.evaluate(`return document.readyState === 'complete' && document.body.innerText.includes(${JSON.stringify(text)})`).catch(() => false))
  await tab.open(preview.address)
  write(join(site, 'index.html'), '<h1>Kestrel</h1>')
  let parts = 0
  const busy = setInterval(() => write(join(site, 'part.txt'), 'x'.repeat(++parts)), 50)
  await sleep(1500)
  check('a build in progress is not shown', (await preview.ask('/')).body.includes('Bluebird'))
  clearInterval(busy)
  await reads('Kestrel')

  // ---- A folder that goes away and comes back
  const aside = join(work, 'aside')
  renameSync(site, aside)
  await preview.until('the message', () => preview.log.includes('Still serving the last good site.'))
  await sleep(1200)
  check('the last good site stays', (await preview.ask('/')).body.includes('Kestrel'))
  check('it says so once', count(preview.log, 'Still serving') === 1, preview.log)
  mkdirSync(site)
  await sleep(1200)
  check('an empty folder does not replace it', (await preview.ask('/')).body.includes('Kestrel'))
  rmSync(site, { recursive: true })
  renameSync(aside, site)
  write(join(site, 'index.html'), '<h1>Magpie</h1>')
  await reads('Magpie')
  await browser.close()
  await preview.stop()

  // ---- A link that names the folder is followed
  symlinkSync(site, join(work, 'link'))
  preview = await start(['link'])
  check('a link that was named is followed', (await preview.ask('/')).body.includes('Magpie'))
  await preview.stop()

  // ---- No index.html: a list of the pages
  const partial = join(work, 'partial')
  write(join(partial, '<img src=x onerror=alert(1)>.html'), '<h1>odd</h1>')
  write(join(partial, 'b & "c".html'), '<h1>quoted</h1>')
  write(join(partial, 'sub/index.html'), '<h1>sub</h1>')
  preview = await start([partial])
  const list = await preview.ask('/')
  check('/ lists the pages', list.status === 200 && list.body.includes('sub/index.html'), list.body)
  check('file names are escaped', !list.body.includes('<img') && list.body.includes('&lt;img src=x onerror=alert(1)&gt;.html'), list.body)
  for (const [, href] of list.body.matchAll(/href="([^"]*)"/g)) check(`the link ${href} opens`, (await preview.ask(`/${href}`)).status === 200)
  const plain = await preview.ask('/nope')
  check('without a 404.html the preview has its own', plain.status === 404 && plain.body.includes('Not found'), plain.body)
  write(join(partial, 'index.html'), '<h1>Now there is one</h1>')
  await preview.shows('/', 'Now there is one')
  await preview.stop()

  // ---- Below a base path
  preview = await start([site, '--base', 'project'])
  check('the address holds the base', preview.base === '/project/', preview.address)
  const based = await preview.ask('/project/')
  check('the site is below the base', based.status === 200 && based.body.includes('Magpie'))
  for (const [path, to] of [['/', '/project/'], ['/project', '/project/'], ['/project/docs', '/project/docs/']]) {
    const { status, location } = await preview.ask(path)
    check(`${path} goes to ${to}`, status === 301 && location === to, `${status} ${location}`)
  }
  check('nothing is above the base', (await preview.ask('/guide')).status === 404)
  check('the reload script is at the root', (await preview.ask('/hemadoc-assets/preview.js')).status === 200)
  await preview.stop()

  // ---- A command that builds the folder
  const repo = join(work, 'repo'), runs = join(work, 'runs'), broken = join(work, 'broken')
  write(join(repo, 'src/page.txt'), 'Heron one')
  write(join(repo, 'theme/name.txt'), 'plain')
  write(join(repo, 'out/tracked.txt'), 'tracked, and written by the build')
  // What the command writes about itself is outside the repository.
  write(join(repo, 'build.sh'), `echo run >> "${runs}"
if [ -e "${broken}" ]; then echo half > out/index.html; echo boom; exit 3; fi
rm -r out
mkdir out
cat src/page.txt theme/*.txt > out/index.html
date +%s%N > out/tracked.txt
`)
  git(repo, 'init', '-q'); git(repo, 'add', '-A'); git(repo, 'commit', '-qm', 'one')
  const ran = () => count(readFileSync(runs, 'utf8'), 'run')
  // `--watch .` holds the folder itself.
  preview = await start(['out', '--run', 'sh build.sh', '--watch', '.'], repo)
  check('the command runs first', ran() === 1 && (await preview.ask('/')).body.includes('Heron one'))
  await sleep(1800)
  check('what it writes in the folder does not start it again', ran() === 1, ran())
  write(join(repo, 'src/page.txt'), 'Heron two')
  await preview.shows('/', 'Heron two')
  write(join(repo, 'theme/more.txt'), ' and more')
  await preview.shows('/', 'and more')
  check('one run for each change', ran() === 3, ran())
  writeFileSync(broken, '')
  write(join(repo, 'src/page.txt'), 'Heron three')
  await preview.until('the failure', () => preview.log.includes('the --run command failed with exit code 3'))
  await sleep(1800)
  check('a failed run keeps the last good site', (await preview.ask('/')).body.includes('Heron two') && preview.log.includes('Still serving the last good site.'), preview.log)
  check('a failed run is not repeated', ran() === 4, ran())
  rmSync(broken)
  write(join(repo, 'src/page.txt'), 'Heron four')
  await preview.shows('/', 'Heron four')
  await preview.stop()

  // Without --watch, tracked files alone count.
  preview = await start(['out', '--run', 'sh build.sh'], repo)
  const first = ran()
  write(join(repo, 'src/page.txt'), 'Heron five')
  await preview.shows('/', 'Heron five')
  write(join(repo, 'src/new.txt'), 'x')
  await sleep(1200)
  check('an untracked file starts nothing', ran() === first + 1, ran() - first)
  git(repo, 'add', 'src/new.txt')
  await preview.until('a run for a new tracked file', () => ran() === first + 2)
  await preview.stop()

  writeFileSync(broken, '')
  const failed = refused(['out', '--run', 'sh build.sh'], repo)
  check('a command that fails at the start ends the preview', failed.status === 1 && failed.stderr.includes('exit code 3'), `${failed.status} ${failed.stderr}`)
  rmSync(broken)

  // ---- Command lines that say no
  const nothing = refused([site, '--run', 'true'])
  check('--run with nothing to watch', nothing.status === 1 && nothing.stderr.includes('--watch'), nothing.stderr)
  for (const [args, part] of [
    [[site, '--theme', 'true'], '--theme'], [[site, '--allow-scripts'], '--allow-scripts'], [[site, '--repository', 'a/b'], '--repository'],
    [[site, '--revision', 'v1'], '--revision'], [[site, '--root', '.'], '--root'], [[site, '--config', 'x.toml'], '--config'],
    [[site, '--watch', 'partial'], '--watch with a folder needs --run'], [['--run', 'true'], '--run works with a folder'], [['--base', '/p/'], '--base works with a folder'],
    [[site, '--base', '//evil.example'], '--base'], [[site, '--run', ''], '--run needs a command'], [[''], 'FOLDER needs a path'],
    [['missing'], 'is not a folder'], [[join(site, 'index.html')], 'is not a folder'],
  ]) {
    const { status, stderr } = refused(args)
    check(`refused: ${args.join(' ').slice(-40)}`, status === 1 && stderr.includes(part), `${status} ${stderr}`)
  }
} catch (error) { failures.push(error.stack) }

if (failures.length) { console.error(`test-preview: ${failures.length} of ${checks} checks failed in ${work}\n${failures.join('\n')}`); process.exit(1) }
rmSync(work, { recursive: true, force: true })
console.log(`ok: test-preview (${checks} checks)`)
process.exit(0)
