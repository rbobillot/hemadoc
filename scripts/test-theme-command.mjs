#!/usr/bin/env node
// `hemadoc serve --theme`: someone writing their own theme, and a theme that misbehaves.
// Usage: scripts/test-theme-command.mjs BINARY
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const binary = resolve(process.argv[2])
const work = mkdtempSync(join(tmpdir(), 'hemadoc-theme-command-'))
let checks = 0
const failures = []
const check = (what, ok, detail = '') => { checks++; if (!ok) failures.push(`${what}${detail ? `: ${detail}` : ''}`) }
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1))
setTimeout(() => { console.error(`test-theme-command: not done in 60 s\n${failures.join('\n')}`); process.exit(1) }, 60_000).unref()

const repo = join(work, 'repo'), scratch = join(work, 'tmp'), theme = join(work, 'my theme'), outside = join(work, 'outside')
const put = (root, path, text) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text) }
const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' } })
mkdirSync(scratch)
put(repo, 'README.md', '# Demo\n\nFirst text.\n')
put(repo, 'art/site.css', ':root { --accent: red }\n')
put(repo, 'hemadoc.toml', '[theme]\ncss = "art/site.css"\n')
put(outside, 'secret.html', 'TOP-SECRET')
git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'x')

// The theme lives outside the repository. It changes a page of the preset and adds one, which has
// no </head>. `mode` makes it misbehave.
put(theme, 'label.txt', 'first label')
put(theme, 'mode', '')
put(theme, 'build.mjs', `
import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
const [site] = process.argv.slice(2)
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const mode = read('mode'), label = read('label.txt'), outside = ${JSON.stringify(outside)}
const pages = JSON.parse(readFileSync(site + '/content.json', 'utf8')).pages.length
const index = readFileSync(site + '/index.html', 'utf8')
writeFileSync(site + '/index.html', index.replace('</main>', '<p>' + label + '</p></main>'))
writeFileSync(site + '/extra.html', '<title>extra</title><p>' + pages + ' pages, folder mode ' + (statSync(site + '/..').mode & 0o777).toString(8))
if (mode === 'fail') { console.error('boom \\u001b[31m'); process.exit(3) }
if (mode === 'links') {
  symlinkSync(outside + '/secret.html', site + '/leak.html')
  symlinkSync(outside, site + '/folder')
  execFileSync('mkfifo', [site + '/pipe.html'])
}
if (mode === 'swap') { rmSync(site, { recursive: true }); symlinkSync(outside, site) }
console.log('drew \\u001b[31m' + label)
`)

const env = { ...process.env, TMPDIR: scratch }
for (const name of ['GITHUB_REPOSITORY', 'GITHUB_REF_TYPE', 'GITHUB_REF_NAME']) delete env[name]
const command = `node "${join(theme, 'build.mjs')}"`

const start = (...args) => {
  const child = spawn(binary, ['serve', '--root', repo, '--repository', 'owner/name', '--port', '0', ...args], { stdio: ['ignore', 'pipe', 'pipe'], env, cwd: work })
  const run = { child, out: '', log: '', exit: null }
  child.stdout.on('data', data => { run.out += data })
  child.stderr.on('data', data => { run.log += data })
  run.gone = new Promise(done => child.once('close', code => { run.exit = code; done(code) }))
  process.on('exit', () => child.kill('SIGKILL'))
  return run
}
let run
const until = async (what, condition) => {
  for (let i = 0; i < 100; i++) { const value = await condition(); if (value) return value; await new Promise(done => setTimeout(done, 50)) }
  throw new Error(`waited 5 s for: ${what}\n${run.out}${run.log}`)
}
const serving = async () => (await until('the address', () => run.out.match(/http:\/\/127\.0\.0\.1:\d+\//)))[0]
const stop = async () => { run.child.kill('SIGINT'); await run.gone }

try {
  run = start('--theme', command, '--watch', theme)
  const address = await serving()
  // A build blocks the preview, which then drops idle connections: ask on a new one each time.
  const ask = url => fetch(url, { headers: { connection: 'close' } })
  const get = async path => { const response = await ask(address + path); return { status: response.status, text: await response.text() } }
  const shows = (path, text) => until(`${path} to hold ${text}`, async () => (await get(path)).text.includes(text))
  const site = () => get('').then(({ text }) => text.match(/data-site="(\d+)"/)?.[1])

  const home = (await get('')).text
  check('the theme runs after the preset, and changes a page', home.includes('First text.') && home.includes('first label') && home.includes('hemadoc-assets/site.css'), home)
  const extra = await get('extra.html')
  check('the theme adds a page', extra.text.includes('1 pages'), extra.text)
  check('its page reloads too, without a </head>', extra.text.includes('preview.js'), extra.text)
  check('the theme works in a folder that only this user can open', extra.text.includes('folder mode 700'), extra.text)
  check('what the theme prints is shown, without control characters', (run.out + run.log).includes('drew  [31mfirst label') && !(run.out + run.log).includes('\u001b'), run.out + run.log)

  // ---- A colour, a page and a theme file
  let before = await site()
  put(repo, 'art/site.css', ':root { --accent: blue }\n')
  await shows('art/site.css', 'blue')
  check('a new colour reloads the page', await site() !== before)
  put(repo, 'README.md', '# Demo\n\nSecond text.\n')
  await shows('', 'Second text.')
  before = await site()
  put(theme, 'label.txt', 'second label')
  await shows('', 'second label')
  check('a theme file reloads the page', await site() !== before)
  const built = () => run.out.split('Built ').length
  let seen = built()
  put(theme, 'parts/new.txt', '')
  await until('a build after a new theme file', () => built() > seen)

  // ---- A theme that fails keeps the last good site
  put(theme, 'label.txt', 'broken label')
  put(theme, 'mode', 'fail')
  await until('the failure', () => run.log.includes('Still serving the last good site.'))
  check('the error says what failed', run.log.includes('theme command') && run.log.includes('boom  [31m') && run.log.includes('3') && !run.log.includes('\u001b'), run.log)
  check('the last good site stays', (await get('')).text.includes('second label'))

  // ---- A theme's output can't lead outside its folder
  put(theme, 'label.txt', 'linked label')
  put(theme, 'mode', 'links')
  await shows('', 'linked label')
  for (const path of ['leak.html', 'folder/secret.html', 'pipe.html', '.hemadoc']) {
    const { status, text } = await get(path)
    check(`${path} is not served`, status === 404 && !text.includes('TOP-SECRET'), `${status}`)
  }
  check('the links are named', run.log.includes('leak.html') && run.log.includes('folder'), run.log)
  const failed = () => run.log.split('Still serving').length
  seen = failed()
  put(theme, 'label.txt', 'swapped label')
  put(theme, 'mode', 'swap')
  await until('the swapped folder to be refused', () => failed() > seen)
  check('a folder that became a link is not read', (await get('secret.html')).status === 404 && (await get('')).text.includes('linked label'))
  check('cleaning up did not follow a link', readFileSync(join(outside, 'secret.html'), 'utf8') === 'TOP-SECRET' && readdirSync(outside).length === 1, readdirSync(outside).join(' '))
  await stop()
  check('nothing is left in the temporary folder', readdirSync(scratch).length === 0, readdirSync(scratch).join(' '))

  // ---- Without a preset the theme draws all, and the configuration can't name a command
  put(theme, 'mode', '')
  put(repo, 'hemadoc.toml', '[theme]\npreset = "none"\ncommand = "touch pwned"\ntheme = "touch pwned"\n')
  put(theme, 'all.mjs', `import { writeFileSync } from 'node:fs'\nwriteFileSync(process.argv[2] + '/index.html', '<p>all mine</p>')\n`)
  run = start('--theme', `node "${join(theme, 'all.mjs')}"`)
  const bare = await serving()
  check('preset none: the theme draws the pages', (await (await fetch(bare)).text()).includes('all mine'))
  check('a command in hemadoc.toml does not run', !existsSync(join(work, 'pwned')) && !existsSync(join(repo, 'pwned')))
  await stop()
  git('checkout', '-q', 'hemadoc.toml')

  // ---- A theme that says a lot, and Ctrl+C while a theme runs, as a terminal sends it
  run = start('--theme', 'head -c 300000 /dev/zero; head -c 300000 /dev/zero >&2; true')
  await serving()
  check('much output does not block the theme', run.out.length > 300000 && run.log.length > 300000, `${run.out.length} ${run.log.length}`)
  await stop()
  const mark = join(work, 'mark')
  const child = spawn(binary, ['serve', '--root', repo, '--port', '0', '--theme', `echo $$ > "${mark}"; exec sleep 30; true`], { stdio: 'ignore', env, detached: true })
  process.on('exit', () => { try { process.kill(-child.pid, 'SIGKILL') } catch {} })
  const sleeper = Number(await until('the theme to start', () => existsSync(mark) && readFileSync(mark, 'utf8').trim()))
  process.kill(-child.pid, 'SIGINT')
  const alive = () => { try { process.kill(sleeper, 0); return true } catch { return false } }
  await until('Ctrl+C to stop the theme too', () => !alive())
  checks++
  // A theme that was interrupted leaves its folder behind.
  for (const name of readdirSync(scratch)) rmSync(join(scratch, name), { recursive: true })

  // ---- Errors at the start
  for (const [args, message] of [[['--theme', 'exit 7'], 'theme command'], [['--theme', 'true', '--watch', join(work, 'nowhere')], 'nowhere']]) {
    run = start(...args)
    await run.gone
    check(`${args.join(' ')} stops with an error`, run.exit === 1 && run.log.includes(message), `${run.exit} ${run.log}`)
  }
  check('a failed start leaves nothing behind', readdirSync(scratch).length === 0, readdirSync(scratch).join(' '))
} catch (error) { failures.push(error.stack) }

if (failures.length) { console.error(`test-theme-command: ${failures.length} of ${checks} checks failed in ${work}\n${failures.join('\n')}`); process.exit(1) }
rmSync(work, { recursive: true, force: true })
console.log(`ok: test-theme-command (${checks} checks)`)
process.exit(0)
