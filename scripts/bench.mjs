#!/usr/bin/env bun
// Measure how fast and how heavy `hemadoc build` and `serve` are, on the repositories of
// bench-repos.mjs. With two binaries, they take turns and the change from the first is shown.
//
// Usage: scripts/bench.mjs BINARY [OTHER] [--json] [--runs N] [--only NAME,NAME] [--check]
//
// Time is the wall clock of one build into an empty folder, after one run that is not counted.
// Peak memory is `VmHWM` of the process, read from /proc without a pause until it ends, in one more
// build that is not timed, and of one `hemadoc content`. It is the highest resident set the kernel saw, in MiB; growth in the last
// microseconds before the exit can be missed. Only Linux has it.
// `--check` exits 3 when the second binary is clearly worse than the first: see LIMITS. Any other
// failure exits with another code, so that a crash is never taken for a loss.
import './stop-on-error.mjs'
import { spawn, spawnSync } from 'node:child_process'
import { closeSync, cpSync, mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'
import { REPOSITORIES, makeRepository } from './bench-repos.mjs'

// A loss is clear when it is above the ratio and also above the floor: a build of a few
// milliseconds doubles by chance. A time must be above both in the median and in the best run: on a
// busy machine one of the two can be far off by itself, a real loss moves them together.
// The evidence is in wiki/performance.md.
const LIMITS = {
  time: { ratio: 1.25, floor: 0.05 },
  memory: { ratio: 1.1, floor: 8 },
  size: { ratio: 1.05, floor: 2048 },
}

const { values: flags, positionals } = parseArgs({ allowPositionals: true, options: { json: { type: 'boolean' }, check: { type: 'boolean' }, runs: { type: 'string', default: '5' }, only: { type: 'string' } } })
const binaries = positionals.map(path => resolve(path))
const runs = Number(flags.runs)
const names = flags.only?.split(',') ?? Object.keys(REPOSITORIES)
if (binaries.length < 1 || binaries.length > 2 || !(runs >= 1) || (flags.check && binaries.length !== 2) || names.some(name => !REPOSITORIES[name])) {
  console.error(`Usage: scripts/bench.mjs BINARY [OTHER] [--json] [--runs N] [--only ${Object.keys(REPOSITORIES).join(',')}] [--check, with OTHER]`)
  process.exit(2)
}

const work = mkdtempSync(join(tmpdir(), 'hemadoc-bench-'))
process.on('exit', () => rmSync(work, { recursive: true, force: true }))
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(1))

const env = { ...process.env }
for (const name of ['GITHUB_REPOSITORY', 'GITHUB_REF_TYPE', 'GITHUB_REF_NAME']) delete env[name]
const build = (repo, out) => ['build', '--root', repo, '--repository', 'owner/name', '--out', out]
const sleep = ms => new Promise(done => setTimeout(done, ms))
// Turn about, and who goes first changes each round, so that a slow moment hits both.
const turns = round => binaries.map((_, i) => round % 2 ? binaries.length - 1 - i : i)

function timed(binary, repo, out) {
  rmSync(out, { recursive: true, force: true })
  const start = performance.now()
  const { status, error } = spawnSync(binary, build(repo, out), { env, stdio: 'ignore' })
  const seconds = (performance.now() - start) / 1000
  if (status !== 0) {
    spawnSync(binary, build(repo, out), { env, stdio: 'inherit' })
    throw new Error(`${binary}: build failed (${error?.message ?? status})`)
  }
  return seconds
}

async function peak(binary, args, output = 'ignore') {
  const stdio = ['ignore', output, 'ignore']
  // Elsewhere there is no reading, but what it writes is still wanted.
  if (process.platform !== 'linux') {
    const { status } = spawnSync(binary, args, { env, stdio })
    if (status !== 0) throw new Error(`${binary}: ${args[0]} failed (${status})`)
    return null
  }
  const child = spawn(binary, args, { env, stdio })
  const ended = new Promise(done => child.once('exit', done))
  // The loop blocks this program, so the ended process is not reaped under our feet: its file stays,
  // without the memory lines.
  let kib = 0
  for (;;) {
    const found = readFileSync(`/proc/${child.pid}/status`, 'latin1').match(/VmHWM:\s*(\d+)/)
    if (!found) break
    kib = Number(found[1])
  }
  const status = await ended
  if (status !== 0 || kib === 0) throw new Error(`${binary}: no memory reading (${status})`)
  return kib / 1024
}

// The document a theme reads, and the memory that writing it takes. A preset does not publish
// `content.json`, so no build here writes it.
async function document(binary, repo) {
  const path = join(work, 'content.json'), file = openSync(path, 'w')
  const memory = await peak(binary, ['content', '--root', repo, '--repository', 'owner/name'], file)
  closeSync(file)
  const bytes = readFileSync(path)
  rmSync(path)
  return { memory, plain: bytes.length, gzip: gzipSync(bytes).length }
}

function sizes(site, pages) {
  const bytes = path => readFileSync(join(site, path))
  const both = paths => paths.reduce((sum, path) => ({ plain: sum.plain + bytes(path).length, gzip: sum.gzip + gzipSync(bytes(path)).length }), { plain: 0, gzip: 0 })
  const output = readdirSync(site, { recursive: true }).reduce((sum, path) => { const file = statSync(join(site, path)); return sum + (file.isFile() ? file.size : 0) }, 0)
  // A page in the middle, and what a browser loads with it. The search index waits for a search.
  const n = Math.floor(pages / 2)
  const page = `docs/section-${String(Math.floor(n / 50)).padStart(2, '0')}/page-${String(n).padStart(4, '0')}.html`
  const loads = [...bytes(page).toString().matchAll(/<(?:link|script|img)\b[^>]*?\s(?:href|src)="([^":]+)"/g)].map(m => relative(site, resolve(site, dirname(page), m[1])))
  return { output, search: both(['hemadoc-assets/search.js']), page: both([page, ...new Set(loads)]) }
}

// From the save of a page until the preview serves it. The preview looks for changes twice a
// second, so each save comes at a random moment of that interval.
async function serve(repositories) {
  const previews = []
  for (const [i, binary] of binaries.entries()) {
    const child = spawn(binary, ['serve', '--root', repositories[i], '--repository', 'owner/name', '--port', '0'], { env, stdio: ['ignore', 'pipe', 'ignore'] })
    process.on('exit', () => child.kill('SIGKILL'))
    let out = ''
    const address = await new Promise((done, fail) => {
      child.stdout.on('data', data => { out += data; const found = out.match(/http:\/\/127\.0\.0\.1:\d+\//); if (found) done(found[0]) })
      child.once('exit', code => fail(new Error(`${binary}: serve stopped (${code})`)))
    })
    previews.push({ child, address, path: join(repositories[i], 'docs/section-00/page-0001.md'), samples: [] })
  }
  for (let round = 0; round < 8; round++) {
    for (const i of turns(round)) {
      const { address, path, samples } = previews[i]
      await sleep(600 + Math.random() * 500)
      const marker = `saved${round}x${i}`
      writeFileSync(join(work, 'saving'), `${readFileSync(path, 'utf8')}\n${marker}\n`)
      const start = performance.now()
      renameSync(join(work, 'saving'), path)
      while (!(await (await fetch(`${address}docs/section-00/page-0001.html`)).text()).includes(marker)) {
        if (performance.now() - start > 60_000) throw new Error(`${binaries[i]}: no rebuild in 60 s`)
        await sleep(5)
      }
      samples.push((performance.now() - start) / 1000)
    }
  }
  for (const { child } of previews) child.kill()
  return previews.map(preview => preview.samples)
}

const median = list => { const sorted = [...list].sort((a, b) => a - b), at = sorted.length >> 1; return sorted.length % 2 ? sorted[at] : (sorted[at - 1] + sorted[at]) / 2 }

const results = { binaries: positionals, repositories: {} }
for (const name of names) {
  const repo = join(work, name), out = join(work, 'site')
  makeRepository(name, repo)
  const time = binaries.map(() => []), memory = [], size = []
  for (const binary of binaries) timed(binary, repo, out)
  for (let round = 0; round < runs; round++) for (const i of turns(round)) time[i].push(timed(binaries[i], repo, out))
  // Memory varies by less than 2% between runs, so once is enough. The site it wrote is measured.
  for (const [i, binary] of binaries.entries()) {
    rmSync(out, { recursive: true, force: true })
    memory[i] = await peak(binary, build(repo, out))
    size[i] = { ...sizes(out, REPOSITORIES[name].pages), content: await document(binary, repo) }
  }
  results.repositories[name] = { time, memory, sizes: size }
  rmSync(out, { recursive: true, force: true })
  // The preview is measured on one repository, the heaviest of 1,000 pages.
  if (name === 'code-1000') {
    const copies = binaries.map((_, i) => join(work, `serve-${i}`))
    for (const copy of copies) cpSync(repo, copy, { recursive: true, preserveTimestamps: true })
    results.repositories[name].serve = await serve(copies)
    for (const copy of copies) rmSync(copy, { recursive: true })
  }
  rmSync(repo, { recursive: true })
}

const mb = n => `${(n / 1e6).toFixed(n < 1e5 ? 3 : n < 1e7 ? 2 : 1)} MB`
const kb = n => `${(n / 1e3).toFixed(n < 1e5 ? 1 : 0)} kB`
const seconds = n => `${n.toFixed(n < 0.1 ? 3 : 2)} s`
const range = list => `${seconds(median(list))} (${seconds(Math.min(...list))} to ${seconds(Math.max(...list))})`
// Each measure: its name, the number that is compared, how one binary's is written, and its limit.
// The time also has its best run, for the check.
const sized = (label, key, unit) => [
  [label, r => r.sizes.map(s => s[key].plain), unit, 'size'],
  [`${label}, gzip`, r => r.sizes.map(s => s[key].gzip), unit, 'size'],
]
const MEASURES = [
  ['Build time, median (best to worst)', r => r.time.map(median), null, 'time', r => r.time.map(range), r => r.time.map(list => Math.min(...list))],
  ['Peak memory', r => r.memory, n => `${n.toFixed(n < 20 ? 1 : 0)} MiB`, 'memory'],
  ['Peak memory of `content`', r => r.sizes.map(s => s.content.memory), n => `${n.toFixed(n < 20 ? 1 : 0)} MiB`, 'memory'],
  ['Output', r => r.sizes.map(s => s.output), mb, 'size'],
  ...sized('`content.json`', 'content', mb),
  ...sized('Search index', 'search', kb),
  ...sized('One page and what it loads', 'page', kb),
  // Shown only: most of it is the wait for the next look, so it says little in one run.
  ['`serve`: from a save to the new page', r => r.serve?.map(median), null, null, r => r.serve?.map(range)],
]

const rows = [], losses = []
for (const [label, numbers, write, limit, written = r => numbers(r).map(n => n === null ? 'n/a' : write(n)), best] of MEASURES) {
  const cells = names.map(name => {
    const result = results.repositories[name], text = written(result)
    if (!text) return ''
    if (binaries.length === 1) return text[0]
    const [before, after] = numbers(result)
    if (before === null) return 'n/a'
    const change = `${after >= before ? '+' : ''}${((after / before - 1) * 100).toFixed(1)}%`
    const rule = LIMITS[limit]
    const above = ([from, to]) => to > from * rule.ratio && to - from > rule.floor
    if (rule && above([before, after]) && (!best || above(best(result)))) {
      losses.push(`${REPOSITORIES[name].title}: ${label.replaceAll('`', '')}: ${change}, the limit is +${Math.round((rule.ratio - 1) * 100)}%`)
    }
    return `${text[0]} → ${text[1]} (${change})`
  })
  // Left out when `--only` skips the repository that the measure needs.
  if (cells.some(Boolean)) rows.push(`| ${label} | ${cells.join(' | ')} |`)
}

if (flags.json) console.log(JSON.stringify({ ...results, losses }))
else {
  console.log(`| ${binaries.length === 1 ? 'Measure' : 'Before → after'} | ${names.map(name => REPOSITORIES[name].title).join(' | ')} |\n|---|${names.map(() => '---|').join('')}\n${rows.join('\n')}`)
  console.log(`\n${runs} timed runs each, ${process.platform} ${process.arch}.`)
}
if (flags.check && losses.length) {
  console.error(`\nClearly worse than the first binary:\n${losses.map(loss => `- ${loss}`).join('\n')}`)
  process.exit(3)
}
