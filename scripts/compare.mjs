#!/usr/bin/env node
// Build the same pages with hemadoc and with other documentation tools, each in its own container,
// and compare time, memory and sizes. Needs Docker on Linux with cgroup v2, Node, git and Chromium.
// How each tool is set up, and what was adapted for it: compare/.
//
// Usage: scripts/compare.mjs [--only TOOL,...] [--sizes NAME,...] [--results FILE] [--keep DIR]
//        scripts/compare.mjs --table [--results FILE]
//
// Results are added to FILE after each tool and size, so a run can be done in parts. Everything takes
// about an hour and a half. Images are kept; they all have the label
// `hemadoc-compare`. What the numbers hold is said in docs/performance.md.
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { cpus, tmpdir } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'
import { REPOSITORIES, makeRepository } from './bench-repos.mjs'
import { launch } from './browser.mjs'
import { TOOLS } from './compare/tools.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const BASE = 'debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979'
// The same for every tool. Four threads of four different cores on the machine of the report.
const LIMITS = { cpus: '0,2,4,6', memory: '6g', seconds: 600 }
const SIZES = ['pages-10', 'pages-1000', 'pages-5000']
// Above 300 pages hemadoc's sidebar lists the current section only. These are shown beside it.
const SECTION = ['hemadoc', ...Object.keys(TOOLS).filter(id => TOOLS[id].section)]

const { values: flags } = parseArgs({ options: { only: { type: 'string' }, sizes: { type: 'string' }, keep: { type: 'string' }, results: { type: 'string', default: 'dist/compare.json' }, table: { type: 'boolean' } } })
const ids = flags.only?.split(',') ?? Object.keys(TOOLS)
const names = flags.sizes?.split(',') ?? SIZES
if (ids.some(id => !TOOLS[id]) || names.some(name => !REPOSITORIES[name])) {
  console.error(`Usage: scripts/compare.mjs [--only ${Object.keys(TOOLS).join(',')}] [--sizes ${SIZES.join(',')}] [--results FILE] [--keep DIR] [--table]`)
  process.exit(2)
}
const file = resolve(flags.results)
const results = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { tools: {} }
const save = () => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, `${JSON.stringify(results, null, 1)}\n`) }

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).trim()
const imageSize = image => Number(docker('image', 'inspect', '-f', '{{.Size}}', image))
const median = list => { const sorted = [...list].sort((a, b) => a - b), at = sorted.length >> 1; return sorted.length % 2 ? sorted[at] : (sorted[at - 1] + sorted[at]) / 2 }

function build(name, context = join(root, 'scripts/compare')) {
  const image = `hemadoc-compare/${name}`
  const { status } = spawnSync('docker', ['build', '--load', '-t', image, '--label', 'hemadoc-compare=1', '-f', join(root, 'scripts/compare', `${name}.Dockerfile`), context], { stdio: ['ignore', 'ignore', 'inherit'] })
  if (status !== 0) throw new Error(`the image of ${name} does not build`)
  return image
}

const container = `hemadoc-compare-${process.pid}`
const remove = () => spawnSync('docker', ['rm', '-f', '-v', container], { stdio: 'ignore' })

// Ctrl-C reaches the container too, which then looks like a build that failed. The signal waits until
// the script is free: let it in before anything of such a run is kept.
const interruption = () => new Promise(done => setTimeout(done, 100))

// One build in a new container: what measure.c says, and the end of what the tool printed.
async function once(tool, image, input, work, { warm = false, env = [], out } = {}) {
  const command = tool.command.join(' ')
  const script = ['set -e', 'cp -r /in/. /site/', tool.prepare, warm && `${command} >/dev/null 2>&1`, warm && `rm -r ${tool.out}`,
    `exec /measure /tmp/result.json /tmp/log ${LIMITS.seconds} ${command}`].filter(Boolean).join('\n')
  remove()
  docker('create', '--name', container, '--label', 'hemadoc-compare=1', '--network', 'none', '--cpuset-cpus', LIMITS.cpus,
    '--memory', LIMITS.memory, '--memory-swap', LIMITS.memory, ...env.flatMap(pair => ['-e', pair]),
    '-v', `${input}:/in:ro`, '-v', `${join(work, 'measure')}:/measure:ro`, image, 'sh', '-c', script)
  const started = spawnSync('docker', ['start', '-a', container], { encoding: 'utf8', maxBuffer: 1 << 26 })
  await interruption()
  const fetch = name => {
    const to = join(work, name)
    rmSync(to, { force: true })
    return spawnSync('docker', ['cp', `${container}:/tmp/${name}`, to], { stdio: 'ignore' }).status === 0 ? readFileSync(to, 'utf8') : null
  }
  const result = fetch('result.json'), log = fetch('log') ?? started.stderr
  const message = log.trim().split('\n').filter(line => line.trim()).slice(-12).join('\n').slice(-1500)
  // At the container's limit the kernel may stop measure with the build: Docker knows why.
  const oom = result === null && docker('inspect', '-f', '{{.State.OOMKilled}}', container) === 'true'
  if (result === null) return { failed: oom ? 'out of memory' : `the container stopped (${started.status})`, message }
  const run = JSON.parse(result)
  if (run.diskFull) return { failed: 'more than 10 GB written', message, ...run }
  if (run.timedOut) return { failed: `more than ${LIMITS.seconds} s`, message, ...run }
  if (run.oomKills > 0) return { failed: 'out of memory', message, ...run }
  if (run.exit !== 0) {
    // Node says either, when its own limits are reached and not the container's.
    const heap = log.match(/.*(heap|process) out of memory.*/)?.[0]
    return { failed: heap ? 'JavaScript out of memory' : `exit ${run.exit}`, message: heap ? `${heap.trim()}\n${message}` : message, ...run }
  }
  if (out) {
    rmSync(out, { recursive: true, force: true })
    docker('cp', `${container}:${tool.out}`, out)
  }
  return run
}

// Fewer runs for a build that takes long.
const wanted = (seconds, pages) => pages > 1000 ? (seconds < 180 ? 3 : 1) : seconds < 12 ? 5 : seconds < 120 ? 3 : 1

async function runs(tool, image, input, work, pages, options) {
  const list = []
  do {
    const run = await once(tool, image, input, work, { ...options, out: list.length ? undefined : options.out })
    if (run.failed) return { failed: run.failed, message: run.message, seconds: run.seconds, memory: run.memory }
    list.push({ seconds: run.seconds, memory: run.memory, rss: run.rss, maxrss: run.maxrss, cgroupPeak: run.cgroupPeak })
  } while (list.length < wanted(list[0].seconds, pages))
  return { runs: list }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' }

// A built site over HTTP, found as a static host finds it. `served` is told of every file sent.
async function serve(site, served = () => {}) {
  const server = createServer((request, response) => {
    const at = decodeURIComponent(request.url.split('?')[0])
    const found = candidate => { const full = join(site, candidate); return full.startsWith(`${site}/`) && existsSync(full) && statSync(full).isFile() ? full : null }
    if (!at.endsWith('/') && !found(at) && found(`${at}/index.html`)) { response.writeHead(301, { location: `${at}/` }).end(); return }
    const full = at.endsWith('/') ? found(`${at}index.html`) : found(at) ?? found(`${at}.html`)
    served(request, full)
    if (!full) { response.writeHead(404).end(); return }
    response.writeHead(200, { 'content-type': TYPES[extname(full)] ?? 'application/octet-stream' }).end(readFileSync(full))
  })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close() } }
}

// What a reader gets, on the 10 page site: the most colours one code block of page 5 shows, and
// whether typing a word that only page 5 has, on page 1, brings up a link to it.
async function features(browser, site, tool, repo) {
  const texts = readdirSync(repo, { recursive: true }).filter(path => path.endsWith('.md')).map(path => [path, readFileSync(join(repo, path), 'utf8').toLowerCase()])
  const [, page5] = texts.find(([path]) => path.endsWith('page-0005.md'))
  const word = page5.match(/(?<![\p{L}-])[a-z]{7,}(?![\p{L}-])/gu).find(word => texts.filter(([, text]) => text.includes(word)).length === 1)
  const { origin, close } = await serve(site)
  const tab = await browser.tab()
  const settle = () => new Promise(done => setTimeout(done, 3000))
  await tab.open(`${origin}/${tool.url(5)}`)
  await settle()
  const colours = await tab.evaluate('return Math.max(0, ...[...document.querySelectorAll("pre code")].map(code => new Set([code, ...code.querySelectorAll("*")].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => getComputedStyle(e).color)).size))')
  let found = null
  if (tool.finds) {
    const [button, input] = tool.finds.map(selector => JSON.stringify(selector))
    await tab.open(`${origin}/${tool.url(1)}`)
    await settle()
    await tab.evaluate(`for (const a of document.links) a.dataset.before = ''; document.querySelector(${button}).click()`)
    await settle()
    await tab.evaluate(`document.querySelector(${input}).focus()`)
    await tab.type(word)
    // Some search on each key, and not on text that arrives at once.
    await tab.evaluate(`const box = document.querySelector(${input}); for (const type of ['input', 'keydown', 'keyup']) box.dispatchEvent(new Event(type, { bubbles: true }))`)
    await settle()
    found = await tab.evaluate('return [...document.links].some(a => a.dataset.before === undefined && a.href.includes("page-0005"))')
  }
  await tab.close()
  close()
  return { colours, word, found }
}

// One page in a headless Chromium, and every file it asks for until it is quiet. Each is counted as
// gzip would send it, in one of three: what was fetched ahead of need (a prefetch, or a service
// worker), the search index, and the rest, which the page needs: HTML, styles, scripts, fonts.
async function page(browser, site, path, searchIndex) {
  const got = new Map()
  let last = Date.now()
  const { origin, close } = await serve(site, (request, full) => {
    last = Date.now()
    if (!full) return
    // What a service worker fetches by itself has its script as referrer.
    const ahead = /prefetch/.test(request.headers['sec-purpose'] ?? '') || /\/(sw|service-worker)[^/]*\.js$/.test(request.headers.referer ?? '')
    // Needed once is needed, whatever else asked for it.
    got.set(full, { gzip: gzipSync(readFileSync(full)).length, ahead: ahead && (got.get(full)?.ahead ?? true) })
  })
  const tab = await browser.tab()
  const outside = new Set()
  tab.on(message => {
    const url = message.method === 'Network.requestWillBeSent' && message.params.request.url
    if (url && url.startsWith('http') && !url.startsWith(origin)) { outside.add(url); last = Date.now() }
  })
  await tab.send('Network.enable')
  await tab.open(`${origin}/${path}`)
  while (Date.now() - last < 3000) await new Promise(done => setTimeout(done, 200))
  const agent = await tab.evaluate('return navigator.userAgent')
  const titles = await tab.evaluate('return [...document.querySelectorAll("h1")].map(h => h.textContent).join(" / ")')
  await tab.close()
  close()
  if (!titles.includes('Page ')) throw new Error(`${path} is not the page: "${titles}"`)
  const files = [...got].map(([full, file]) => ({ path: full.slice(site.length + 1), ...file }))
  // Fonts and styles from other hosts are asked for as the browser asks.
  for (const url of outside) {
    const bytes = await fetch(url, { headers: { 'user-agent': agent } }).then(r => r.ok ? r.arrayBuffer() : null)
    if (bytes === null) throw new Error(`no answer: ${url}`)
    files.push({ path: url, gzip: gzipSync(Buffer.from(bytes)).length, ahead: false })
  }
  const sum = list => list.reduce((total, file) => total + file.gzip, 0)
  const index = file => !file.ahead && searchIndex?.test(file.path)
  const needed = files.filter(file => !file.ahead && !index(file))
  return {
    needed: sum(needed), fonts: sum(needed.filter(file => /\.(woff2?|ttf|otf)$/.test(file.path))), search: sum(files.filter(index)), ahead: sum(files.filter(file => file.ahead)),
    files: files.length, outside: [...new Set([...outside].map(url => new URL(url).host))],
    largest: files.sort((a, b) => b.gzip - a.gzip).slice(0, 4),
  }
}

function outputSize(site) {
  let bytes = 0, files = 0
  for (const path of readdirSync(site, { recursive: true })) {
    const found = statSync(join(site, path))
    if (found.isFile()) { bytes += found.size; files++ }
  }
  return { bytes, files }
}

const seconds = n => `${n < 0.1 ? n.toFixed(3) : n < 10 ? n.toFixed(2) : n.toFixed(0)} s`
const bytes = n => n < 1e6 ? `${(n / 1e3).toFixed(0)} kB` : n < 1e9 ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} MB` : `${(n / 1e9).toFixed(1)} GB`
const mib = n => `${(n / 2 ** 20).toFixed(n < 2 ** 24 ? 1 : 0)} MiB`

function table() {
  const listed = Object.keys(TOOLS).filter(id => results.tools[id])
  const lines = []
  const middle = (list, key) => median(list.map(run => run[key]))
  const rows = (name, id) => {
    const size = results.tools[id]?.sizes[name]
    if (!size) return []
    const cell = measured => {
      if (!measured) return 'not run'
      if (measured.failed) return `failed: ${measured.failed}`
      const times = measured.runs.map(run => run.seconds)
      return `${seconds(median(times))}${times.length > 1 ? ` (${seconds(Math.min(...times))} to ${seconds(Math.max(...times))})` : ', one run'}`
    }
    const row = (title, cold, warm) => {
      const memory = cold.runs ? mib(middle(cold.runs, 'memory')) : ''
      const loaded = size.page && cold.runs ? [bytes(size.output.bytes), bytes(size.page.needed), bytes(size.page.fonts), bytes(size.page.search), bytes(size.page.ahead)] : ['', '', '', '', '']
      return `| ${title} | ${cell(cold)} | ${warm} | ${memory} | ${loaded.join(' | ')} |`
    }
    // With a larger heap, the output and the page are of that build.
    const raised = size.raisedHeap ? [row(`${TOOLS[id].title}, heap raised to 5 GB`, size.raisedHeap, '')] : []
    const first = size.raisedHeap ? `| ${TOOLS[id].title} | ${cell(size.cold)} | | | | | | | |` : row(TOOLS[id].title, size.cold, size.cold.failed ? '' : cell(size.warm))
    return [first, ...raised]
  }
  const head = '| Tool | Build | Second build, cache kept | Peak memory | Output | Page needs, gzip | of it fonts | Search index with it | Fetched ahead |\n|---|---|---|---|---|---|---|---|---|'
  for (const name of SIZES) {
    for (const [title, group] of [['', listed.filter(id => !TOOLS[id].section)], [', sidebar of the section only', listed.filter(id => SECTION.includes(id))]]) {
      const found = group.flatMap(id => rows(name, id))
      if (found.length > (title ? 1 : 0) && (!title || REPOSITORIES[name].pages > 300)) lines.push(`### ${REPOSITORIES[name].title}${title}\n\n${head}\n${found.join('\n')}\n`)
    }
  }
  lines.push(`### Memory, by three readings\n\nAt 1,000 pages: the cgroup's anonymous memory, which the tables show; the sum of VmRSS over all processes; ru_maxrss of the largest process.\n\n| Tool | anon | sum of VmRSS | ru_maxrss |\n|---|---|---|---|\n${listed.flatMap(id => { const cold = results.tools[id].sizes['pages-1000']?.cold; return cold?.runs ? [`| ${TOOLS[id].title} | ${mib(middle(cold.runs, 'memory'))} | ${mib(middle(cold.runs, 'rss'))} | ${mib(middle(cold.runs, 'maxrss'))} |`] : [] }).join('\n')}\n`)
  lines.push(`### Set-up\n\n| Tool | Version | Installed | Search | Adapted |\n|---|---|---|---|---|\n${listed.filter(id => !TOOLS[id].of).map(id => `| ${TOOLS[id].title} | ${results.tools[id].version.replaceAll('\n', ', ')} | ${bytes(results.tools[id].install)} | ${TOOLS[id].search} | ${TOOLS[id].changes} |`).join('\n')}`)
  return lines.join('\n')
}

if (flags.table) {
  console.log(table())
  process.exit(0)
}

const work = mkdtempSync(join(tmpdir(), 'hemadoc-compare-'))
process.on('exit', () => { remove(); rmSync(work, { recursive: true, force: true }) })
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1))

build('measure')
remove()
docker('create', '--name', container, 'hemadoc-compare/measure')
docker('cp', `${container}:/measure`, join(work, 'measure'))
remove()
const baseSize = () => { try { return imageSize(BASE) } catch { docker('pull', '-q', BASE); return imageSize(BASE) } }

results.machine = { cpu: cpus()[0].model, docker: docker('version', '-f', '{{.Server.Version}}') }
results.limits = LIMITS
const commit = execFileSync('git', ['-C', root, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
const browser = await launch()
const base = baseSize()

for (const id of ids) {
  const tool = TOOLS[id]
  const image = build(tool.of ?? id, id === 'hemadoc' ? root : undefined)
  // The tool's own version lines, without build dates and hashes.
  const version = docker('run', '--rm', '--network', 'none', '--label', 'hemadoc-compare=1', image, ...tool.version)
  // The runs of one version are never mixed with those of another.
  const before = results.tools[id]
  if (before && before.version !== version) {
    (results.earlier ??= {})[`${id} ${before.version}, commit ${before.commit}`] = before
    delete results.tools[id]
  }
  const entry = results.tools[id] ??= { sizes: {} }
  Object.assign(entry, { commit, version })
  entry.install = imageSize(image) - base
  // Ten pages, built and not counted before each size, so that the files of the tool are in the
  // page cache for every counted run.
  const tiny = join(work, 'tiny'), first = join(work, `first-${id}`)
  if (!existsSync(tiny)) makeRepository('pages-10', tiny)
  mkdirSync(first)
  tool.adapt(tiny, first)
  for (const name of names) {
    const pages = REPOSITORIES[name].pages
    await once(tool, image, first, work)
    const repo = join(work, name), input = join(work, `${name}-${id}`), out = join(work, 'out')
    if (!existsSync(repo)) makeRepository(name, repo)
    const markdown = readdirSync(repo, { recursive: true }).filter(path => path.endsWith('.md'))
    ;(results.repositories ??= {})[name] = { pages, markdownBytes: markdown.reduce((sum, path) => sum + statSync(join(repo, path)).size, 0) }
    mkdirSync(input)
    tool.adapt(repo, input)
    console.error(`${id}, ${name}`)
    const size = { date: new Date().toISOString().slice(0, 10) }
    size.cold = await runs(tool, image, input, work, pages, { out })
    let env = []
    // A Node tool that fills its default heap is tried once more with a larger one, and both are kept.
    if (tool.node && size.cold.failed === 'JavaScript out of memory') {
      env = ['NODE_OPTIONS=--max-old-space-size=5120']
      size.raisedHeap = await runs(tool, image, input, work, pages, { env, out })
    }
    const built = size.cold.runs || size.raisedHeap?.runs
    if (built) {
      if (tool.cache && size.cold.runs) size.warm = await runs(tool, image, input, work, pages, { warm: true })
      size.output = outputSize(out)
      size.page = await page(browser, out, tool.url(Math.floor(pages / 2)), tool.searchIndex)
      if (pages === 10) size.features = await features(browser, out, tool, repo)
    }
    entry.sizes[name] = size
    save()
    // The rule of the comparison: search and coloured code, unless the set-up says otherwise.
    if (size.features && (size.features.found === false || size.features.colours < 2 !== !!tool.uncoloured)) {
      console.error(`${id}: search or colours are not what its set-up says: ${JSON.stringify(size.features)}`)
      process.exitCode = 1
    }
    // To look at what was built. A copy, as the folder may be on another disk.
    if (flags.keep && built) {
      const kept = join(resolve(flags.keep), `${id}-${name}`)
      rmSync(kept, { recursive: true, force: true })
      cpSync(out, kept, { recursive: true })
    }
    rmSync(out, { recursive: true, force: true })
    rmSync(input, { recursive: true })
    console.error(JSON.stringify(size, (key, value) => key === 'runs' ? `${value.length} runs, ${median(value.map(r => r.seconds)).toFixed(3)} s, ${mib(median(value.map(r => r.memory)))}` : value))
    remove()
  }
}
await browser.close()
