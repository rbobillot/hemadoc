// The smallest driver for a headless Chromium: launch, open a page, evaluate, press keys.
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export async function launch() {
  const profile = mkdtempSync(join(tmpdir(), 'hemadoc-chromium-'))
  const binary = process.env.CHROMIUM ?? 'chromium'
  const child = spawn(binary, ['--headless=new', ...(process.env.CHROMIUM_FLAGS?.split(' ') ?? []), '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], {
    stdio: ['ignore', 'ignore', 'pipe'],
    // Everything it writes stays in the temporary profile.
    env: { ...process.env, XDG_CONFIG_HOME: profile, XDG_CACHE_HOME: profile },
  })
  // Also when the script fails half-way.
  process.on('exit', () => child.kill())
  const address = await new Promise((done, fail) => {
    let log = ''
    child.stderr.on('data', data => { log += data; const m = log.match(/ws:\/\/\S+/); if (m) done(m[0]) })
    child.on('error', fail)
    child.on('exit', code => fail(new Error(`Chromium stopped (${code}): ${log.slice(-800)}`)))
  })
  const socket = new WebSocket(address)
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail })
  let last = 0
  const waiting = new Map(), listeners = new Set()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      const { done, fail } = waiting.get(message.id)
      waiting.delete(message.id)
      message.error ? fail(new Error(message.error.message)) : done(message.result)
    } else for (const listener of listeners) listener(message)
  }
  const call = (method, params = {}, sessionId) => new Promise((done, fail) => {
    // A page can wait for something that never comes. Say which call it was instead of hanging.
    const late = setTimeout(() => fail(new Error(`no answer in 15 s: ${method} ${JSON.stringify(params).slice(0, 200)}`)), 15_000)
    waiting.set(++last, { done: value => { clearTimeout(late); done(value) }, fail: error => { clearTimeout(late); fail(error) } })
    socket.send(JSON.stringify({ id: last, method, params, sessionId }))
  })

  return {
    async tab({ width = 1280, height = 800, mode = 'light', phone = false } = {}) {
      const { browserContextId } = await call('Target.createBrowserContext')
      const { targetId } = await call('Target.createTarget', { url: 'about:blank', browserContextId })
      const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true })
      const send = (method, params) => call(method, params, sessionId)
      const problems = []
      let loaded
      listeners.add(message => {
        if (message.sessionId !== sessionId) return
        if (message.method === 'Page.loadEventFired') loaded?.()
        if (message.method === 'Runtime.exceptionThrown') problems.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text)
        if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') problems.push(`${message.params.entry.text} ${message.params.entry.url ?? ''}`)
      })
      for (const domain of ['Page', 'Runtime', 'Log']) await send(`${domain}.enable`)
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: phone })
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode }, { name: 'prefers-reduced-motion', value: 'reduce' }] })
      const evaluate = async code => {
        const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true, userGesture: true })
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
        return result.value
      }
      return {
        send, evaluate, problems,
        async open(url, { settle = true } = {}) {
          const ready = new Promise((done, fail) => {
            const late = setTimeout(() => fail(new Error(`did not load in 15 s: ${url}`)), 15_000)
            loaded = () => { clearTimeout(late); done() }
          })
          await send('Page.navigate', { url })
          await ready
          // Page timers don't run with scripts disabled.
          if (settle) await evaluate('await new Promise(done => setTimeout(done, 60))')
        },
        async key(key, code = key, windowsVirtualKeyCode = 0, text) {
          await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, text })
          await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode })
        },
        type: text => send('Input.insertText', { text }),
        close: () => call('Target.disposeBrowserContext', { browserContextId }),
      }
    },
    async close() { const gone = new Promise(done => child.once('exit', done)); await call('Browser.close').catch(() => {}); await gone; socket.close() },
  }
}
