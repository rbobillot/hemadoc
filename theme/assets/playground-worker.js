// Runs the engine of the project away from the page, so that an endless loop can be ended from outside.
// The first message names the engine. Each later one asks for `check` or `run`.
let engine

const told = one => {
  if (typeof one.check !== 'function') throw new TypeError('the engine has no check')
  return { about: typeof one.about === 'string' ? one.about.slice(0, 2000) : '', run: typeof one.run === 'function' }
}

addEventListener('message', async ({ data }) => {
  const answer = fields => postMessage({ number: data.number, ...fields })
  try {
    if (data.engine) {
      engine = await import(data.engine)
      // One for each language, or one for all.
      answer(engine.engines ? { engines: Object.fromEntries(Object.entries(engine.engines).map(([language, one]) => [language, told(one)])) } : told(engine))
      return
    }
    const value = await (engine.engines?.[data.info.language] ?? engine)[data.what](data.code, data.info)
    // Cut here already: a copy of a million problems would hold up the page.
    answer({ value: Array.isArray(value) ? value.slice(0, 100) : typeof value?.output === 'string' ? { output: value.output.slice(0, 100_000) } : value })
  } catch {
    answer({ failed: true })
  }
})
