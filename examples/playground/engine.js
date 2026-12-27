// The engine of a playground for `pond`, a made-up command line for a garden pond. It checks one
// command on each line, and `run` plays them on a pond that is only in memory.

export const about = 'Checks the names of the commands and options of pond. It moves no water.'

const COMMANDS = { fill: ['--litres'], drain: ['--litres'], status: [] }
const HOLDS = 1000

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

// A problem with the word, and a fix when one of the right names is close to it.
const unknown = (what, word, names) => {
  const name = names.find(one => distance(one, word.text) < 3)
  return { from: word.from, to: word.to, message: `Unknown ${what} "${word.text}".${name ? ` Did you mean "${name}"?` : ''}`, fix: name }
}

// Each command with its words, and where each word stands in the whole text.
const commands = code => [...code.matchAll(/.+/g)].map(line => ({
  number: code.slice(0, line.index).split('\n').length,
  words: [...line[0].split(/(^|\s)#/)[0].matchAll(/\S+/g)].map(word => ({ text: word[0], from: line.index + word.index, to: line.index + word.index + word[0].length })),
})).filter(command => command.words.length)

export function check(code) {
  const problems = []
  for (const { number, words: [tool, command, ...rest] } of commands(code)) {
    if (tool.text !== 'pond') problems.push(unknown('tool', tool, ['pond']))
    else if (!command) problems.push({ line: number, message: 'Which command: fill, drain or status?' })
    else if (!Object.hasOwn(COMMANDS, command.text)) problems.push(unknown('command', command, Object.keys(COMMANDS)))
    else for (let i = 0; i < rest.length; i += 2) {
      const [option, value] = [rest[i], rest[i + 1]]
      if (!COMMANDS[command.text].includes(option.text)) problems.push(unknown('option', option, COMMANDS[command.text]))
      else if (!/^\d+$/.test(value?.text ?? '')) problems.push({ line: number, message: `${option.text} takes a whole number.` })
      else if (Number(value.text) > HOLDS) problems.push({ from: value.from, to: value.to, severity: 'warning', message: `The pond holds ${HOLDS} litres.` })
    }
  }
  return problems
}

export function run(code) {
  if (check(code).some(problem => problem.severity !== 'warning')) return { output: 'Not run: fix the errors first.' }
  let level = 0
  const said = commands(code).map(({ words: [, command, , value] }) => {
    const litres = Number(value?.text ?? 0)
    if (command.text === 'fill') level = Math.min(HOLDS, level + litres)
    if (command.text === 'drain') level = Math.max(0, level - litres)
    return command.text === 'status' ? `${level} litres in the pond` : `${command.text}: ${litres} litres`
  })
  return { output: said.join('\n') }
}
