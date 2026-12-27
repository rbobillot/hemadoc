#!/usr/bin/env bun
// examples/awesome/refresh.mjs against a server on this machine that answers like the API of GitHub,
// and the file it writes against the binary. Usage: scripts/test-refresh.mjs BINARY
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const binary = resolve(process.argv[2])
const script = new URL('../examples/awesome/refresh.mjs', import.meta.url).pathname
const work = mkdtempSync(join(tmpdir(), 'hemadoc-refresh-'))
let passed = 0, failed = 0
const check = (what, ok, detail = '') => {
  if (ok) passed++
  else { failed++; console.error(`FAIL ${what}: ${detail}`) }
}

// `answer` turns the repositories of one request into a response.
let requests = [], answer
const repository = stars => ({ stargazerCount: stars, isArchived: false, licenseInfo: null, defaultBranchRef: null })
const usual = asked => Response.json({ data: Object.fromEntries(asked.map(({ alias }) => [alias, repository(1)])) })
const server = Bun.serve({ hostname: '127.0.0.1', port: 0, async fetch(request) {
  const { query, variables } = await request.json()
  const asked = Array.from({ length: Object.keys(variables).length / 2 }, (_, i) => ({ alias: `r${i}`, owner: variables[`o${i}`], name: variables[`n${i}`] }))
  requests.push({ query, asked, token: request.headers.get('authorization') })
  // Where a redirect leads: an answer that would be taken.
  return new URL(request.url).pathname === '/elsewhere' ? usual(asked) : answer(asked)
} })
const out = join(work, 'awesome.json')
const run = async (list, env = {}) => {
  writeFileSync(join(work, 'README.md'), list)
  requests = []
  const process_ = Bun.spawn(['bun', '--no-env-file', script, 'README.md', 'awesome.json'], { cwd: work, stdout: 'pipe', stderr: 'pipe', env: { PATH: process.env.PATH, GITHUB_GRAPHQL_URL: `http://127.0.0.1:${server.port}/graphql`, GITHUB_TOKEN: 'secret', ...env } })
  const [code, stdout, stderr] = await Promise.all([process_.exited, new Response(process_.stdout).text(), new Response(process_.stderr).text()])
  return { code, said: stdout + stderr }
}
const written = () => JSON.parse(readFileSync(out, 'utf8'))

answer = asked => Response.json({ data: Object.fromEntries(asked.map(({ alias, name }) => [alias, {
  one: { stargazerCount: 1234, isArchived: true, licenseInfo: { spdxId: 'MIT' }, defaultBranchRef: { target: { committedDate: '2026-11-30T23:00:00+02:00' } } },
  two: { stargazerCount: 2, isArchived: false, licenseInfo: { spdxId: 'NOASSERTION' }, defaultBranchRef: null },
}[name] ?? repository(1)])) })
const list = [
  '- [one](https://github.com/a/one) and again https://github.com/a/one.',
  '- <https://github.com/A/One/#readme> [two](http://www.github.com/a/two.git)',
  '- [no](https://github.com/a) [no](https://github.com/a/one/issues) [no](https://gitlab.com/a/b) [no](https://github.com.evil.example/a/b) [no](https://github.com/a/..)',
].join('\n')
let done = await run(list)
check('writes the facts', done.code === 0, done.said)
check('each address as the list writes it, in order', Object.keys(written()).join(' ') === 'http://www.github.com/a/two.git https://github.com/A/One/#readme https://github.com/a/one', Object.keys(written()).join(' '))
check('with the fields of hemadoc', JSON.stringify(written()['https://github.com/a/one']) === '{"stars":1234,"updated":"2026-11-30","license":"MIT","archived":true}' && JSON.stringify(written()['http://www.github.com/a/two.git']) === '{"stars":2}', readFileSync(out, 'utf8'))
check('one line for each address', readFileSync(out, 'utf8').split('\n').length === 6)
check('a repository is asked for once, with the token', requests.length === 1 && requests[0].asked.length === 2 && requests[0].token === 'bearer secret', JSON.stringify(requests.map(r => r.asked)))
check('owners and names travel as variables only', !/\bone\b|\btwo\b|"a"/.test(requests[0].query) && requests[0].query.includes('repository(owner: $o1, name: $n1)'), requests[0].query)
check('it leaves no other file', readdirSync(work).sort().join(' ') === 'README.md awesome.json', readdirSync(work).join(' '))

// hemadoc takes the file as it is.
execFileSync('git', ['init', '-q', work])
writeFileSync(join(work, 'hemadoc.toml'), '[plugins]\nawesome = { page = "README.md", facts = "awesome.json" }\n')
execFileSync('git', ['-C', work, 'add', '-A'])
const report = execFileSync(binary, ['check', '--root', work, '--strict', '--format', 'json'], { stdio: 'pipe' }).toString()
check('hemadoc accepts it', !report.includes('facts-invalid'), report)
execFileSync(binary, ['build', '--root', work, '--out', join(work, 'site')], { stdio: 'pipe' })
check('and shows it', readFileSync(join(work, 'site/index.html'), 'utf8').includes('data-stars="1234" data-updated="2026-11-30"'))

answer = usual
done = await run(Array.from({ length: 250 }, (_, i) => `- https://github.com/o/r${i}`).join('\n'))
check('100 repositories a request', done.code === 0 && requests.map(r => r.asked.length).join() === '100,100,50' && Object.keys(written()).length === 250, `${done.code} ${requests.map(r => r.asked.length)}`)

const two = '- https://github.com/a/gone\n- https://github.com/a/shut\n- https://github.com/a/here\n'
writeFileSync(out, JSON.stringify({ 'https://github.com/a/gone': { stars: 7 }, 'https://github.com/a/shut': { stars: 8 } }))
answer = asked => Response.json({
  data: Object.fromEntries(asked.map(({ alias, name }) => [alias, name === 'here' ? repository(9) : null])),
  errors: asked.filter(a => a.name !== 'here').map(a => ({ type: a.name === 'gone' ? 'NOT_FOUND' : 'FORBIDDEN', path: [a.alias], message: 'no' })),
})
done = await run(two)
check('a repository that is gone stops nothing, and one that may not be read keeps its facts', done.code === 0 && JSON.stringify(written()) === '{"https://github.com/a/here":{"stars":9},"https://github.com/a/shut":{"stars":8}}', `${done.said} ${readFileSync(out, 'utf8')}`)

// A part of a repository that could not be read is not news that it is gone.
writeFileSync(out, JSON.stringify({ 'https://github.com/a/part': { stars: 7, updated: '2026-01-02', license: 'MIT' } }))
answer = asked => Response.json({
  data: Object.fromEntries(asked.map(({ alias }) => [alias, repository(9)])),
  errors: asked.map(a => ({ type: a.name === 'part' ? 'FORBIDDEN' : undefined, path: [a.alias, 'defaultBranchRef', 'target'], message: 'no' })),
})
done = await run('- https://github.com/a/part\n- https://github.com/a/new\n')
check('a repository that is read in part keeps the facts it had', done.code === 0 && JSON.stringify(written()) === '{"https://github.com/a/new":{"stars":9},"https://github.com/a/part":{"stars":7,"updated":"2026-01-02","license":"MIT"}}', `${done.said} ${readFileSync(out, 'utf8')}`)

answer = usual
const spelled = [
  ['[a](https://github.com/o/a_)', 'https://github.com/o/a_'],
  ['<https://github.com/o/b_>', 'https://github.com/o/b_'],
  ['<a href="https://github.com/o/c_">c</a>', 'https://github.com/o/c_'],
  ['[d]: https://github.com/o/d_', 'https://github.com/o/d_'],
  ['_https://github.com/o/e_', 'https://github.com/o/e'],
  ['see https://github.com/o/f_.', 'https://github.com/o/f'],
  ['[g](https://github.com/o/g\\_h)', 'https://github.com/o/g_h'],
]
done = await run(spelled.map(([written_]) => written_).join('\n\n'))
check('a name is read as Markdown reads it', done.code === 0 && Object.keys(written()).join(' ') === spelled.map(([, address]) => address).join(' ') && requests[0].asked.map(a => a.name).join() === 'a_,b_,c_,d_,e,f,g_h', `${done.said} ${Object.keys(written())}`)

const started = performance.now()
done = await run(`https://example.com/${'.'.repeat(400_000)}x https://github.com/o/a`)
check('a long run of punctuation takes no long time', done.code === 0 && performance.now() - started < 10_000, `${done.code} ${Math.round(performance.now() - started)} ms`)

for (const broken of ['{', '[]', 'null', '']) {
  writeFileSync(out, broken)
  done = await run('- https://github.com/o/a')
  check(`a file of facts that is "${broken}" stops it`, done.code === 1 && done.said.includes('awesome.json') && readFileSync(out, 'utf8') === broken && !requests.length, `${done.code} ${done.said}`)
}
writeFileSync(out, '{}')
done = await run('- https://github.com/o/a')

const before = readFileSync(out, 'utf8')
const many = Array.from({ length: 150 }, (_, i) => `- https://github.com/o/r${i}`).join('\n')
for (const [what, reply, env] of [
  ['an error status', () => new Response('no', { status: 502 })],
  ['an answer that is no JSON', () => new Response('<html>')],
  ['no data', () => Response.json({ errors: [{ message: 'Bad credentials' }] })],
  ['a rate limit', asked => Response.json({ data: Object.fromEntries(asked.map(a => [a.alias, null])), errors: [{ type: 'RATE_LIMITED', message: 'slow down' }] })],
  ['a silent gap', () => Response.json({ data: {} })],
  ['a failure of the second request', asked => asked.length === 100 ? usual(asked) : new Response('', { status: 500 })],
  ['a redirect', () => Response.redirect(`http://127.0.0.1:${server.port}/elsewhere`, 307)],
  ['no server', usual, { GITHUB_GRAPHQL_URL: 'http://127.0.0.1:1/graphql' }],
  ['no token', usual, { GITHUB_TOKEN: '' }],
]) {
  answer = reply
  done = await run(many, env)
  check(`${what}: exit 1, and the file as it was`, done.code === 1 && readFileSync(out, 'utf8') === before && !done.said.includes('secret'), `${done.code} ${done.said}`)
}
check('a failure leaves no other file', !readdirSync(work).some(name => name.endsWith('.tmp')), readdirSync(work).join(' '))

server.stop(true)
if (failed) {
  console.error(`test-refresh: ${failed} of ${passed + failed} checks failed, in ${work}`)
  process.exit(1)
}
rmSync(work, { recursive: true, force: true })
console.log(`ok: test-refresh (${passed} checks)`)
