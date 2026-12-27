#!/usr/bin/env bun
// Writes the facts of an awesome list for hemadoc: the stars, last commit, licence and archived flag
// of each GitHub repository that the list links to. No dependency.
//
//   GITHUB_TOKEN=... bun refresh.mjs [LIST.md] [FACTS.json]
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'

const [list = 'README.md', out = 'awesome.json'] = process.argv.slice(2)
const api = process.env.GITHUB_GRAPHQL_URL || 'https://api.github.com/graphql'
const token = process.env.GITHUB_TOKEN
// What hemadoc reads at most.
const MAX_ADDRESSES = 20_000
const PER_REQUEST = 100

const stop = message => {
  console.error(`refresh: ${message}`)
  process.exit(1)
}
if (!token) stop('set GITHUB_TOKEN')

// The addresses of repositories, each as the list writes it, by `owner/name`.
const wanted = new Map()
let count = 0
// A bare address ends before the punctuation after it, as in Markdown; one in a link is whole.
const bare = found => {
  let end = found.length
  while (end && '.,:;!?*_~'.includes(found[end - 1])) end--
  return found.slice(0, end)
}
// `\_` in Markdown is `_`.
const text = readFileSync(list, 'utf8').replace(/\\([_.-])/g, '$1')
for (const match of text.matchAll(/https?:\/\/[^\s<>()"'`[\]{}|\\]+/gi)) {
  const [found] = match
  const linked = /(\]\([ \t]*|<|\b(?:href|src)=["']?|\]:[ \t]*)$/i.test(text.slice(Math.max(0, match.index - 8), match.index))
  const address = linked ? found : bare(found)
  const [, owner, name] = address.match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?(?:#.*)?$/i) ?? []
  if (!name || name === '.' || name === '..') continue
  const key = `${owner}/${name}`.toLowerCase()
  const repository = wanted.get(key) ?? { owner, name, addresses: new Set() }
  if (!repository.addresses.has(address)) count++
  repository.addresses.add(address)
  wanted.set(key, repository)
}
if (count > MAX_ADDRESSES) stop(`${list} links to more than ${MAX_ADDRESSES} addresses of repositories`)

// The facts of last time. A file that cannot be read is not taken for none.
let previous = {}
if (existsSync(out)) {
  try { previous = JSON.parse(readFileSync(out, 'utf8')) } catch (error) { stop(`${out}: ${error.message}`) }
  if (previous === null || typeof previous !== 'object' || Array.isArray(previous)) stop(`${out} is not a JSON object`)
}

// Owners and names are of the list, so they travel as variables, never as part of the query.
const queryFor = many => {
  const numbers = [...Array(many).keys()]
  return `query(${numbers.map(i => `$o${i}: String!, $n${i}: String!`).join(', ')}) {
  ${numbers.map(i => `r${i}: repository(owner: $o${i}, name: $n${i}) { ...facts }`).join('\n  ')}
}
fragment facts on Repository {
  stargazerCount isArchived licenseInfo { spdxId }
  defaultBranchRef { target { ... on Commit { committedDate } } }
}`
}

const ask = async batch => {
  const variables = Object.fromEntries(batch.flatMap((repository, i) => [[`o${i}`, repository.owner], [`n${i}`, repository.name]]))
  const response = await fetch(api, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(60_000),
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'hemadoc-awesome-facts' },
    body: JSON.stringify({ query: queryFor(batch.length), variables }),
  })
  if (!response.ok) throw new Error(`the API answered ${response.status}`)
  const { data, errors = [] } = await response.json()
  if (!data) throw new Error(errors[0]?.message ?? 'the API sent no data')
  // A repository that is gone has no facts. One that the token may not read, or that was read only in
  // part, keeps those it had. Anything else is a failed request.
  const refused = new Map(), partial = new Set()
  for (const error of errors) {
    if (error.path?.length > 1 && data[error.path[0]]) partial.add(error.path[0])
    else if (error.type !== 'NOT_FOUND' && error.type !== 'FORBIDDEN' || !error.path) throw new Error(error.message)
    else refused.set(error.path[0], error.type)
  }
  return batch.map((repository, i) => {
    const found = data[`r${i}`]
    if (!found && !refused.has(`r${i}`)) throw new Error(`no answer for ${repository.owner}/${repository.name}`)
    return { repository, found, kept: partial.has(`r${i}`) || refused.get(`r${i}`) === 'FORBIDDEN' }
  })
}

const factsOf = found => {
  const license = found.licenseInfo?.spdxId
  const date = found.defaultBranchRef?.target?.committedDate
  return {
    stars: found.stargazerCount,
    ...date && { updated: date.slice(0, 10) },
    ...license && license !== 'NOASSERTION' && { license },
    ...found.isArchived && { archived: true },
  }
}

const facts = new Map()
const repositories = [...wanted.values()]
try {
  for (let from = 0; from < repositories.length; from += PER_REQUEST) {
    for (const { repository, found, kept } of await ask(repositories.slice(from, from + PER_REQUEST))) {
      for (const address of repository.addresses) {
        if (kept && Object.hasOwn(previous, address)) facts.set(address, previous[address])
        else if (found) facts.set(address, factsOf(found))
      }
    }
  }
} catch (error) {
  // Nothing is written: a file with fewer facts would look like news.
  stop(`${error.message}; ${out} is left as it was`)
}

// One line for each address, in order, so that a commit shows what changed.
const lines = [...facts.keys()].sort().map(address => `  ${JSON.stringify(address)}: ${JSON.stringify(facts.get(address))}`)
// A new file, then a rename: a half-written one is never read.
const part = `${out}.${process.pid}.tmp`
writeFileSync(part, lines.length ? `{\n${lines.join(',\n')}\n}\n` : '{}\n', { flag: 'wx' })
renameSync(part, out)
console.log(`refresh: ${facts.size} addresses in ${out}`)
