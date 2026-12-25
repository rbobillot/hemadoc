#!/usr/bin/env node
// The repositories that benchmarks build. They are the same on every machine: the text comes from a
// seeded generator and the commits have fixed names and dates. Objects are packed, as in a clone.
// Usage: scripts/bench-repos.mjs DIR [NAME...]
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPOSITORIES = {
  'pages-10': { title: '10 pages', pages: 10, files: 0 },
  'pages-1000': { title: '1,000 pages', pages: 1000, files: 0 },
  // The most that hemadoc takes.
  'pages-5000': { title: '5,000 pages', pages: 5000, files: 0 },
  'code-1000': { title: '1,000 pages, 5,000 source files', pages: 1000, files: 5000 },
}

// mulberry32: small, seeded, and the same everywhere.
function random(seed) {
  return limit => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return (((t ^ (t >>> 14)) >>> 0) % limit)
  }
}

// Words of two to four syllables, about one in thirty with an accent. The first ones come up most, as
// in prose: text from a few dozen words would compress far better than a real page.
const VOCABULARY = 6000
const SYLLABLES = 'a an ar be ca con de di en er fi for ge in is ko la le lo ma mi mo na ne no or pa per po pro ra re ri ro sa se si so sta ta te ter ti to tra tu un ur ve vi'.split(' ')
const WORDS = (() => {
  const rand = random(0), found = new Set()
  while (found.size < VOCABULARY) {
    const word = Array.from({ length: 2 + rand(3) }, () => SYLLABLES[rand(SYLLABLES.length)]).join('')
    found.add(rand(20) ? word : word.replace('e', 'é'))
  }
  return [...found]
})()

const many = (count, make) => Array.from({ length: count }, (_, i) => make(i))
const two = n => String(n).padStart(2, '0')
const four = n => String(n).padStart(4, '0')
const pagePath = n => `docs/section-${two(Math.floor(n / 50))}/page-${four(n)}.md`
const filePath = n => `src/module-${two(n % 100)}/file_${four(n)}.rs`

const words = (rand, count) => many(count, () => WORDS[rand(1 + rand(1 + rand(WORDS.length)))]).join(' ')
const sentence = rand => { const text = words(rand, 8 + rand(12)); return `${text[0].toUpperCase()}${text.slice(1)}.` }

// One function of a source file, eight lines that no other function holds.
const func = (file, f) => [
  `pub fn step_${file}_${f}(input: &[u8], limit: usize) -> usize {`,
  `    let mut total_${file}_${f} = 0;`,
  `    for (at, byte) in input.iter().enumerate().take(limit) {`,
  `        if *byte == ${(file + f) % 251} {`,
  `            total_${file}_${f} += at * ${f + 2};`,
  `        }`,
  `    }`,
  `    total_${file}_${f}`,
  `}`,
]
const FUNCTIONS = 16
const source = file => `//! Module ${file} of the benchmark.\n\n${many(FUNCTIONS, f => func(file, f).join('\n')).join('\n\n')}\n`

function page(n, { pages, files }) {
  const rand = random(n + 1)
  // Page 0 is the README, so page `n` is at `pagePath(n)` for the others.
  const link = () => { const to = 1 + rand(pages - 1); return n === 0 ? pagePath(to) : `../section-${two(Math.floor(to / 50))}/page-${four(to)}.md` }
  const code = i => {
    if (files === 0) return `\`\`\`sh\nhemadoc build --root ${words(rand, 1)}-${n}\nhemadoc check --strict\nhemadoc serve --port ${4000 + i}\n\`\`\``
    // Twelve blocks a page, spread over all files and functions.
    const k = n * 12 + i, file = k % files, f = Math.floor(k / files) % FUNCTIONS
    return `\`\`\`rust\n${func(file, f).slice(0, 7).join('\n')}\n\`\`\``
  }
  const sections = many(4, s => [
    `## ${words(rand, 3)} ${s + 1}`,
    `${sentence(rand)} ${sentence(rand)} See [${words(rand, 2)}](${link()}) and \`${words(rand, 1)}_${rand(1000)}\`.`,
    `${sentence(rand)} **${words(rand, 2)}** ${sentence(rand)} _${words(rand, 2)}_.`,
    `### ${words(rand, 2)}`,
    many(4, () => `- ${sentence(rand)}`).join('\n'),
    `| Option | Default | Meaning |\n|---|---|---|\n${many(4, () => `| \`${words(rand, 1)}\` | ${rand(100)} | ${sentence(rand)} |`).join('\n')}`,
    ...many(files === 0 ? 1 : 3, i => code(s * 3 + i)),
    `${sentence(rand)} ${sentence(rand)} ${sentence(rand)}[^${s + 1}]`,
    `<!-- ${sentence(rand)} -->`,
    `<details>\n<summary>${words(rand, 3)}</summary>\n\n${sentence(rand)}\n\n</details>`,
    `[^${s + 1}]: ${sentence(rand)}`,
  ].join('\n\n'))
  return `# Page ${n}: ${words(rand, 3)}\n\n${sentence(rand)} [Next](${link()}).\n\n${sections.join('\n\n')}\n`
}

/** Write one of `REPOSITORIES` into `dir`, commit it and pack it. */
export function makeRepository(name, dir) {
  const shape = REPOSITORIES[name]
  if (!shape) throw new Error(`no repository ${name}: ${Object.keys(REPOSITORIES).join(', ')}`)
  const write = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text) }
  // `dir` must be new: files of an earlier repository would be committed with these.
  mkdirSync(dir)
  for (let n = 0; n < shape.pages; n++) write(n === 0 ? 'README.md' : pagePath(n), page(n, shape))
  for (let n = 0; n < shape.files; n++) write(filePath(n), source(n))
  const date = '2000-01-01T00:00:00Z'
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }
  const git = (...args) => execFileSync('git', ['-C', dir, '-c', 'user.name=bench', '-c', 'user.email=bench@example.com', '-c', 'commit.gpgsign=false', '-c', 'gc.auto=0', ...args], { env, stdio: ['ignore', 'ignore', 'inherit'] })
  git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'benchmark'); git('repack', '-adq')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [out, ...names] = process.argv.slice(2)
  if (!out) { console.error('Usage: scripts/bench-repos.mjs DIR [NAME...]'); process.exit(2) }
  mkdirSync(out, { recursive: true })
  for (const name of names.length ? names : Object.keys(REPOSITORIES)) makeRepository(name, join(out, name))
}
