// The engine for a `hemadoc.toml`. hemadoc itself judges it, from `check.blood`, compiled to WebAssembly.
// It gives one message, as the command line does. What is here finds its place in the text, and a name to put there.

export const about = 'Checked by hemadoc itself, compiled to WebAssembly. It does not know your files, so it can\'t tell whether a page exists.'

const { instance } = await WebAssembly.instantiate(await (await fetch(new URL('config.wasm', import.meta.url))).arrayBuffer())
const { memory, blood_alloc, blood_free, check_config, __wasm_call_ctors } = instance.exports
__wasm_call_ctors?.()

const LONGEST = 4096
const say = code => {
  const bytes = new TextEncoder().encode(code), size = bytes.length + 1
  const text = blood_alloc(size, 16) >>> 0, out = blood_alloc(LONGEST, 16) >>> 0
  // A view of the memory is good until the next allocation.
  new Uint8Array(memory.buffer, text, bytes.length).set(bytes)
  const length = check_config(text, bytes.length, out, LONGEST)
  const said = new TextDecoder().decode(new Uint8Array(memory.buffer, out, length))
  blood_free(text, size)
  blood_free(out, LONGEST)
  return said
}

// How many letters to add, drop or change to turn `a` into `b`.
const distance = (a, b) => {
  let row = [...Array(b.length + 1).keys()]
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

// Where a key such as `plugins.tabs` or a table stands. A quoted key, or one in an inline table, is not found.
const places = (code, name) => {
  const last = name.split('.').at(-1), found = []
  // A name in a text or a comment is none, so both are blank here, at the same length.
  const bare = code.replace(/"""(?:\\[\s\S]|[^\\])*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'[^'\n]*'|#[^\n]*/g, text => text.replace(/[^\n]/g, ' '))
  let table = ''
  for (const { 0: line, index } of bare.matchAll(/[^\n]+/g)) {
    const [head, path] = line.match(/^\s*\[\[?\s*([\w.-]+)/) ?? line.match(/^\s*([\w.-]+)(?=\s*=)/) ?? []
    if (!path) continue
    const isTable = head.includes('[')
    if ((isTable || !table ? path : `${table}.${path}`) === name) found.push({ from: index + head.length - last.length, to: index + head.length })
    if (isTable) table = path
  }
  return found
}

// The options of the theme and their values are named without their table and their key.
const OPTIONS = { 'theme preset': 'theme.preset', palette: 'theme.palette', landing: 'theme.landing' }

export function check(code) {
  const message = say(code)
  if (!message) return []
  const [, line, rest] = message.match(/^line (\d+), column \d+: (.*)$/s) ?? []
  if (line) return [{ line: Number(line), message: rest }]
  const [, kind, name = ''] = message.match(/^(?:unknown ([a-z ]+) )?`([^`]+)`/) ?? []
  if (!kind) {
    // Of several tables of one name, the message does not say which is wrong. No place is better than a wrong one.
    const all = places(code, name), tables = places(code, name.split('.').slice(0, -1).join('.'))
    return [{ ...all.length === 1 && tables.length < 2 ? all[0] : {}, message }]
  }
  // What is unknown is wrong wherever it stands, so the first place will do.
  let [at] = places(code, OPTIONS[kind] ?? (kind === 'theme option' ? `theme.${name}` : name))
  if (at && OPTIONS[kind]) {
    const before = code.slice(at.to).match(/^\s*=\s*["']/)?.[0].length
    at = before && code.startsWith(name, at.to + before) ? { from: at.to + before, to: at.to + before + name.length } : undefined
  }
  // The right names follow the `;`, in backticks when there are other words too.
  const after = message.slice(message.indexOf('; ') + 2), wrong = name.split('.').at(-1)
  const names = after.includes('`') ? [...after.matchAll(/`([\w-]+)`/g)].map(one => one[1]) : after.replace(/^known keys:|^use | or /g, ' ').match(/[\w-]+/g) ?? []
  const [near] = names.map(one => [one, distance(one, wrong)]).sort((a, b) => a[1] - b[1])
  // Two letters off at most, and fewer than half of them: `x` is no slip for anything.
  return [{ ...at, message, fix: near?.[1] < Math.min(3, wrong.length / 2) ? near[0] : undefined }]
}
