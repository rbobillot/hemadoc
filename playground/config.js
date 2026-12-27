// The engine for a `hemadoc.toml`. hemadoc itself judges it, from `check.blood`, compiled to WebAssembly.
// It gives one message, as the command line does. What is here finds the place of it in the text.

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

// Where the text names `name`: as a table or a key, such as `plugins.tabs`, or else as a value.
const places = (code, name) => {
  const last = name.split('.').at(-1), found = []
  let table = ''
  for (const { 0: line, index } of code.matchAll(/.+/g)) {
    const [head, path] = line.match(/^\s*\[\[?\s*([\w.-]+)/) ?? line.match(/^\s*([\w.-]+)(?=\s*=)/) ?? []
    if (!path) continue
    const isTable = head.includes('['), whole = isTable || !table ? path : `${table}.${path}`
    if (isTable) table = path
    // An option of the theme is named without its table.
    if (whole === name || whole === `theme.${name}`) found.push(index + head.length)
  }
  if (!found.length) for (const { 0: value, index } of code.matchAll(/"[^"\n]*"/g)) if (value === `"${name}"`) found.push(index + value.length - 1)
  return found.map(to => ({ from: to - last.length, to }))
}

export function check(code) {
  const message = say(code)
  if (!message) return []
  const [, line, rest] = message.match(/^line (\d+), column \d+: (.*)$/s) ?? []
  if (line) return [{ line: Number(line), message: rest }]
  const name = message.match(/`([^`]+)`/)?.[1] ?? '', all = places(code, name)
  if (!message.startsWith('unknown')) return [{ ...all.length === 1 ? all[0] : {}, message }]
  // What is unknown is wrong wherever it stands. The right names follow the first `;`.
  const names = message.slice(message.indexOf(';')).match(/[\w-]+/g) ?? [], wrong = name.split('.').at(-1)
  const [near] = names.map(one => [one, distance(one, wrong)]).sort((a, b) => a[1] - b[1])
  return [{ ...all[0], message, fix: near?.[1] < 3 ? near[0] : undefined }]
}
