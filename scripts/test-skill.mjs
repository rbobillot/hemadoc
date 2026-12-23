#!/usr/bin/env node
// The skill in skills/hemadoc/ sends an agent to someone else's repository, where a command or an
// option that does not exist costs them. Whatever it names must exist here. The binary judges
// what it can: commands, flags, and every TOML block, which must build.
// Usage: scripts/test-skill.mjs BINARY
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const binary = resolve(process.argv[2])
// Only the repositories made here, never the caller's git configuration or CI variables.
Object.assign(process.env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' })
for (const name of ['GITHUB_REPOSITORY', 'GITHUB_REF_TYPE', 'GITHUB_REF_NAME', 'HEMADOC_STRICT']) delete process.env[name]
const root = fileURLToPath(new URL('..', import.meta.url))
const read = path => readFileSync(join(root, path), 'utf8')
const skill = read('skills/hemadoc/SKILL.md')
const problems = []

const blocks = [...skill.matchAll(/^ *```(\w*)\n([\s\S]*?)^ *```$/gm)].map(([, language, text]) => ({ language, text }))
const prose = skill.replace(/^ *```[\s\S]*?^ *```$/gm, '')
const spans = [...prose.matchAll(/`([^`\n]+)`/g)].map(m => m[1])
const code = [...spans, ...blocks.flatMap(block => block.text.split('\n'))]

// Commands and their flags, asked to the binary.
const help = command => {
  const run = spawnSync(binary, [...command, '--help'], { encoding: 'utf8' })
  return run.status === 0 ? run.stdout + run.stderr : null
}
const commands = [...help([]).matchAll(/^ {2}(\w+) /gm)].map(m => m[1]).filter(name => name !== 'help')
const flags = new Map(commands.map(name => [name, new Set(help([name]).match(/--[a-z-]+/g))]))
const anyFlag = new Set([...flags.values()].flatMap(set => [...set]))
for (const line of code) {
  // Everything after `hemadoc` or after the image is for hemadoc; before it, for Docker.
  const call = line.match(/(?:^\s*|\/)hemadoc(?::[\w.]+)? +([a-z-].*)/)
  if (!call) continue
  const [first, ...rest] = call[1].split('#')[0].trim().split(/\s+/)
  const command = first.startsWith('-') ? null : first
  if (command && !flags.has(command)) { problems.push(`no command \`hemadoc ${command}\``); continue }
  const known = command ? flags.get(command) : new Set(['--help', '--version'])
  for (const word of [first, ...rest]) if (word.startsWith('--') && !known.has(word)) problems.push(`\`hemadoc ${command ?? ''}\` has no flag ${word}`)
}

// The action: its version and its inputs.
const version = read('app/main.blood').match(/VERSION: str = "([^"]+)"/)[1]
const inputs = [...read('action.yml').match(/^inputs:\n([\s\S]*?)^runs:/m)[1].matchAll(/^ {2}([\w-]+):/gm)].map(m => m[1])
for (const [, used] of skill.matchAll(/(?:rbobillot\/hemadoc@v|ghcr\.io\/rbobillot\/hemadoc:)([\d.]+)/g)) {
  if (used !== version) problems.push(`version ${used} is not ${version}`)
}
for (const { text } of blocks.filter(block => block.language === 'yaml')) {
  const lines = text.split('\n')
  lines.forEach((line, i) => {
    if (!line.includes('uses: rbobillot/hemadoc@')) return
    const indent = line.indexOf('uses:')
    for (let n = i + 1; n < lines.length && lines[n].search(/\S/) >= indent; n++) {
      const key = lines[n].slice(indent).match(/^ {2}([\w-]+):/)?.[1]
      if (key && !inputs.includes(key)) problems.push(`the action has no input \`${key}\``)
    }
  })
}

// Each TOML block is a whole `hemadoc.toml`: build it in a repository that holds what it names.
const work = mkdtempSync(join(tmpdir(), 'hemadoc-skill.'))
const toml = blocks.filter(block => block.language === 'toml')
if (!toml.length) problems.push('no TOML block to check')
toml.forEach(({ text }, i) => {
  const repo = join(work, `repo${i}`)
  const put = (path, content) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true })
    writeFileSync(join(repo, path), content)
  }
  const value = key => text.match(new RegExp(`^${key} *= *"([^"]*)"`, 'm'))?.[1]
  const snippet = value('contains') ?? 'run();'
  put('README.md', `# Demo\n\nA demo.\n\n\`\`\`\n${snippet}\n\`\`\`\n`)
  for (const [path] of text.matchAll(/[\w./-]+\.(?:md|svg|css)(?=")/g)) {
    if (path === 'README.md') continue
    put(path, path.endsWith('.svg') ? '<svg xmlns="http://www.w3.org/2000/svg"/>\n' : path.endsWith('.css') ? ':root {}\n' : '# Page\n')
  }
  if (value('file')) put(value('file'), `${value('from')}\n    ${snippet}\n${value('to') ?? ''}\n`)
  put('hemadoc.toml', text)
  const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args])
  git('init', '-q')
  git('add', '-A')
  git('commit', '-qm', 'first')
  const run = spawnSync(binary, ['build', '--root', repo, '--out', join(work, `site${i}`), '--repository', 'owner/name', '--strict'], { encoding: 'utf8' })
  if (run.status !== 0) problems.push(`TOML block ${i + 1} does not build:\n${run.stderr}`)
})
rmSync(work, { recursive: true })

// Names in the text: a configuration key, a theme option or value, a report code, an input.
// Words the text may quote that are git's or the report's, not hemadoc's to define.
const names = new Set([
  'main', 'origin', 'warning',
  ...commands, ...inputs,
  ...[...read('core/config.blood').matchAll(/only_keys\([\w.]+, "[\w.]*", " ([\w ]+) "\)/g)].flatMap(m => m[1].split(' ')),
  ...[...read('theme/theme.blood').matchAll(/"([a-z]+)"/g)].map(m => m[1]),
  ...[...read('docs/check.md').matchAll(/^\| `([\w-]+)` \|/gm)].map(m => m[1]),
])
for (const span of spans) {
  const name = span.match(/^\[{0,2}([a-z][a-z_-]*)\]{0,2}$/)?.[1]
  if (name && !names.has(name)) problems.push(`\`${span}\` is not a command, key, option, code or input`)
  if (span.startsWith('--') && !anyFlag.has(span.split(' ')[0])) problems.push(`no flag ${span}`)
}

// The documentation it sends the reader to.
for (const [, path] of skill.matchAll(/github\.com\/rbobillot\/hemadoc\/(?:blob|tree)\/main\/([\w./-]+?)(?=[)#\s])/g)) {
  if (!existsSync(join(root, path))) problems.push(`links to ${path}, which does not exist`)
}

for (const problem of problems) console.error(problem)
if (problems.length) process.exit(1)
console.log('ok: test-skill')
