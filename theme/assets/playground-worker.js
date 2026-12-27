// Runs the engine of the project away from the page, so that an endless loop can be ended from outside.
// The first message names the engine. Each later one asks for `check` or `run`.
let engine

addEventListener('message', async ({ data }) => {
  const answer = fields => postMessage({ number: data.number, ...fields })
  try {
    if (data.engine) {
      engine = await import(data.engine)
      if (typeof engine.check !== 'function') throw new TypeError('the engine has no check')
      answer({ about: typeof engine.about === 'string' ? engine.about.slice(0, 2000) : '', run: typeof engine.run === 'function' })
      return
    }
    const value = await engine[data.what](data.code, data.info)
    // Cut here already: a copy of a million problems would hold up the page.
    answer({ value: Array.isArray(value) ? value.slice(0, 100) : typeof value?.output === 'string' ? { output: value.output.slice(0, 100_000) } : value })
  } catch {
    answer({ failed: true })
  }
})
