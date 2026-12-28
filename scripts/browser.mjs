// The smallest driver for a headless Chromium or Firefox: launch, open a page, evaluate, press keys.
// HEMADOC_BROWSER=firefox picks Firefox, and safari picks Safari (macOS).
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// How long an answer or a page may take. A busy machine needs much more than an idle one.
const patience = 60_000

// Start a browser that prints the address of its remote control, and talk to it.
async function connect(name, binary, args, env, path = '') {
  const child = spawn(binary, args, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...env } })
  child.stdout.resume()
  // Also when the script fails half-way.
  process.on('exit', () => child.kill())
  const address = await new Promise((done, fail) => {
    let log = ''
    child.stderr.on('data', data => { log += data; const m = log.match(/ws:\/\/\S+/); if (m) done(m[0] + path) })
    child.on('error', fail)
    child.on('exit', code => fail(new Error(`${name} stopped (${code}): ${log.slice(-800)}`)))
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
      message.error ? fail(new Error(message.error.message ?? `${message.error}: ${message.message}`)) : done(message.result)
    } else for (const listener of listeners) listener(message)
  }
  const call = (method, params = {}, sessionId) => new Promise((done, fail) => {
    // A page can wait for something that never comes. Say which call it was instead of hanging.
    const late = setTimeout(() => fail(new Error(`no answer in ${patience / 1000} s: ${method} ${JSON.stringify(params).slice(0, 200)}`)), patience)
    waiting.set(++last, { done: value => { clearTimeout(late); done(value) }, fail: error => { clearTimeout(late); fail(error) } })
    socket.send(JSON.stringify({ id: last, method, params, sessionId }))
  })

  const stop = async method => {
    const gone = new Promise(done => child.once('exit', done))
    await call(method).catch(() => child.kill())
    await gone
    socket.close()
  }
  return { call, listeners, stop }
}

// A profile takes tens of megabytes, and /tmp can be a small RAM disk. Helpers can outlive the browser for a moment.
const drop = profile => rmSync(profile, { recursive: true, force: true, maxRetries: 5 })

const middle = selector => `const box = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [box.x + box.width / 2, box.y + box.height / 2]`

export const launch = () => ({ firefox, safari }[process.env.HEMADOC_BROWSER] ?? chromium)()

async function chromium() {
  const profile = mkdtempSync(join(tmpdir(), 'hemadoc-chromium-'))
  const args = ['--headless=new', ...(process.env.CHROMIUM_FLAGS?.split(' ') ?? []), '--disable-gpu', '--disable-dev-shm-usage', '--no-first-run', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']
  // Everything it writes stays in the temporary profile.
  const { call, listeners, stop } = await connect('Chromium', process.env.CHROMIUM ?? 'chromium', args, { XDG_CONFIG_HOME: profile, XDG_CACHE_HOME: profile })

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
        // Ask while the window is in front, as `:focus` needs it. Here every tab believes that it is.
        front: evaluate,
        // Every event of this tab, after its domain is enabled with `send`.
        on: listener => listeners.add(message => { if (message.sessionId === sessionId) listener(message) }),
        async open(url, { settle = true } = {}) {
          const ready = new Promise((done, fail) => {
            // Does the page still load, or does it not even answer? The next failure should tell (#125).
            const late = setTimeout(async () => {
              const answer = send('Runtime.evaluate', { expression: 'document.readyState + " " + location.href' }).then(({ result }) => result.value, error => error.message)
              const state = await Promise.race([answer, new Promise(done => setTimeout(done, 5000, 'the page does not answer'))])
              fail(new Error(`did not load in ${patience / 1000} s: ${url} (${state})`))
            }, patience)
            loaded = () => { clearTimeout(late); done() }
          })
          // A navigation that is refused leaves it to fail later, with nobody waiting.
          ready.catch(() => {})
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
        async click(selector) {
          const [x, y] = await evaluate(middle(selector))
          for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
        },
        close: () => call('Target.disposeBrowserContext', { browserContextId }),
      }
    },
    async close() { await stop('Browser.close'); drop(profile) },
  }
}

// Firefox speaks WebDriver BiDi. It can't emulate a colour scheme or disable scripts for one tab: both are
// preferences, so each combination gets its own Firefox.
async function firefox() {
  const instances = {}
  // Only the window in front takes keys and shows a focus, and a new one opens in front. The parts of the
  // test open several, so what needs the front waits for its turn.
  let last = Promise.resolve()
  const turn = act => {
    const done = last.then(act)
    last = done.catch(() => {})
    return done
  }
  const start = async (mode, scripts) => {
    const profile = mkdtempSync(join(tmpdir(), 'hemadoc-firefox-'))
    const prefs = { 'layout.css.prefers-color-scheme.content-override': mode === 'dark' ? 0 : 1, 'ui.prefersReducedMotion': 1, 'ui.useOverlayScrollbars': 1, 'javascript.enabled': scripts }
    writeFileSync(join(profile, 'user.js'), Object.entries(prefs).map(([name, value]) => `user_pref("${name}", ${value});\n`).join(''))
    const browser = await connect('Firefox', process.env.FIREFOX ?? 'firefox', ['--headless', '--no-remote', '--remote-debugging-port', '0', '--profile', profile], { XDG_CONFIG_HOME: profile, XDG_CACHE_HOME: profile }, '/session')
    await browser.call('session.new', { capabilities: {} })
    await browser.call('session.subscribe', { events: ['log.entryAdded', 'network.responseCompleted', 'network.fetchError'] })
    return { ...browser, profile }
  }
  const keys = { Enter: '\uE007', Tab: '\uE004', Escape: '\uE00C', ArrowUp: '\uE013', ArrowDown: '\uE015', ArrowLeft: '\uE012', ArrowRight: '\uE014', Home: '\uE011', End: '\uE010' }
  return {
    async tab({ width = 1280, height = 800, mode = 'light', scripts = true } = {}) {
      const { call, listeners } = await (instances[`${mode} ${scripts}`] ??= start(mode, scripts))
      const { userContext } = await call('browser.createUserContext')
      const { context } = await turn(() => call('browsingContext.create', { type: 'window', userContext }))
      const problems = []
      listeners.add(({ method, params }) => {
        if ((params.source ?? params).context !== context) return
        if (method === 'log.entryAdded' && params.level === 'error') problems.push(params.text)
        if (method === 'network.responseCompleted' && params.response.status >= 400) problems.push(`${params.response.status} ${params.request.url}`)
        // Leaving a page drops what it was still loading.
        if (method === 'network.fetchError' && params.errorText !== 'NS_BINDING_ABORTED') problems.push(`${params.errorText} ${params.request.url}`)
      })
      const resize = (width, height) => call('browsingContext.setViewport', { context, viewport: { width, height } })
      await resize(width, height)
      const evaluate = async code => {
        // With scripts off a promise never settles, so ask for the value at once.
        const expression = scripts ? `(async () => JSON.stringify(await (async () => { ${code} })()))()` : `JSON.stringify((() => { ${code} })())`
        const { result, exceptionDetails } = await call('script.evaluate', { expression, target: { context }, awaitPromise: scripts, userActivation: true })
        if (exceptionDetails) throw new Error(exceptionDetails.text)
        return result.value === undefined ? undefined : JSON.parse(result.value)
      }
      const inFront = act => turn(async () => {
        await call('browsingContext.activate', { context })
        return act()
      })
      const press = actions => inFront(() => call('input.performActions', { context, actions: [{ type: 'key', id: 'keyboard', actions }] }))
      const strokes = values => values.flatMap(value => [{ type: 'keyDown', value }, { type: 'keyUp', value }])
      return {
        evaluate, problems,
        front: code => inFront(() => evaluate(code)),
        // The few Chromium commands a test sends by name. Any other fails loudly.
        async send(method, params) {
          if (method === 'Emulation.setDeviceMetricsOverride') return resize(params.width, params.height)
          if (method === 'Emulation.setScriptExecutionDisabled') {
            if (!scripts) return // Already off, by preference.
          }
          throw new Error(`no Firefox equivalent: ${method}`)
        },
        async open(url, { settle = true } = {}) {
          await call('browsingContext.navigate', { context, url, wait: 'complete' })
          if (settle && scripts) await evaluate('await new Promise(done => setTimeout(done, 60))')
        },
        key: key => press(strokes([keys[key] ?? key])),
        type: text => press(strokes([...text])),
        async click(selector) {
          const [x, y] = (await evaluate(middle(selector))).map(Math.round)
          await call('input.performActions', { context, actions: [{ type: 'pointer', id: 'mouse', actions: [{ type: 'pointerMove', x, y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] }] })
        },
        close: () => call('browser.removeUserContext', { userContext }),
      }
    },
    async close() {
      for (const instance of Object.values(instances)) {
        const { stop, profile } = await instance
        await stop('browser.close')
        drop(profile)
      }
    },
  }
}

// Safari speaks classic WebDriver, through safaridriver. "Allow remote automation" has to be on in its
// Developer settings. It runs one session with one window, so tabs are used in turn (`serial`). It can't
// disable scripts and doesn't report console errors: checks that need those are skipped (`lacks`).
async function safari() {
  const port = await new Promise(done => { const probe = createServer().listen(0, '127.0.0.1', () => { const { port } = probe.address(); probe.close(() => done(port)) }) })
  const driver = spawn(process.env.SAFARIDRIVER ?? '/usr/bin/safaridriver', ['-p', String(port)], { stdio: 'ignore' })
  process.on('exit', () => driver.kill())
  const call = async (method, path, body) => {
    const response = await fetch(`http://localhost:${port}${path}`, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(30_000) })
    const { value } = await response.json()
    if (value?.error) throw new Error(`${method} ${path}: ${value.message}`)
    return value
  }
  for (let i = 0; ; i++) {
    if (await call('GET', '/status').catch(() => null)) break
    if (i === 100) throw new Error('safaridriver did not start')
    await new Promise(done => setTimeout(done, 100))
  }
  const { sessionId } = await call('POST', '/session', { capabilities: {} })
  const session = (method, path, body) => call(method, `/session/${sessionId}${path}`, body)
  const run = (script, args = []) => session('POST', '/execute/sync', { script, args })
  const keys = { Enter: '\uE007', Tab: '\uE004', Escape: '\uE00C', ArrowUp: '\uE013', ArrowDown: '\uE015', ArrowLeft: '\uE012', ArrowRight: '\uE014', Home: '\uE011', End: '\uE010' }
  const press = values => session('POST', '/actions', { actions: [{ type: 'key', id: 'keyboard', actions: values.flatMap(value => [{ type: 'keyDown', value }, { type: 'keyUp', value }]) }] })
  // The size asked for is the page's, and the window has a toolbar around it.
  const resize = async (width, height) => {
    const rect = await session('POST', '/window/rect', { x: 0, y: 0, width, height })
    const [inner, tall] = await run('return [innerWidth, innerHeight]')
    await session('POST', '/window/rect', { x: 0, y: 0, width: width + rect.width - inner, height: height + rect.height - tall })
    const [got] = await run('return [innerWidth]')
    if (got !== width) throw new Error(`Safari gave a page ${got} px wide for ${width}`)
  }
  // A page nobody can see gets no mouse click, and checks fail that have nothing wrong. A new window says
  // that it is hidden for a moment.
  let seen = false
  for (let i = 0; i < 50 && !seen; i++) {
    seen = await run('return document.visibilityState') === 'visible'
    if (!seen) await new Promise(done => setTimeout(done, 100))
  }
  if (!seen) {
    await call('DELETE', `/session/${sessionId}`).catch(() => {})
    throw new Error('Safari hides its page, so no mouse click would reach it: unlock the screen and keep the window in sight')
  }
  return {
    serial: true,
    lacks: { scripts: true, errors: true },
    // Its window does not get narrower.
    minWidth: 336,
    async tab({ width = 1280, height = 800, mode = 'light' } = {}) {
      await resize(width, height)
      let fresh = true
      const evaluate = async code => {
        const script = `const done = arguments[arguments.length - 1]; (async () => { ${code} })().then(value => done({ value }), error => done({ thrown: String(error) }))`
        const result = await session('POST', '/execute/async', { script, args: [] })
        if (result.thrown) throw new Error(result.thrown)
        return result.value
      }
      return {
        evaluate,
        front: evaluate,
        problems: [],
        async send(method, params) {
          if (method === 'Emulation.setDeviceMetricsOverride') return resize(params.width, params.height)
          throw new Error(`no Safari equivalent: ${method}`)
        },
        async open(url, { settle = true } = {}) {
          await session('POST', '/url', { url: 'about:blank' })
          await session('POST', '/url', { url })
          // The light or dark that was asked for is what a reader would have saved.
          // An empty page has no storage.
          if (fresh && url !== 'about:blank') {
            fresh = false
            await run('localStorage.clear(); localStorage.setItem("hemadoc-mode", arguments[0])', [mode])
            await session('POST', '/refresh', {})
          }
          if (settle) await evaluate('await new Promise(done => setTimeout(done, 60))')
        },
        key: key => press([keys[key] ?? key]),
        type: text => press([...text]),
        async click(selector) {
          // Safari can't be told that the reader wants less motion, so the page may still be scrolling to a
          // heading, and a click where the element was would miss it. Behind another app Safari drops a click
          // without a word: whoever uses the Mac may come back.
          const at = await evaluate(`const at = () => { ${middle(selector)} }
            const until = Date.now() + 25_000
            for (let was = at(), now; Date.now() < until; was = now) {
              await new Promise(done => setTimeout(done, 100))
              now = at()
              if (document.hasFocus() && now.join() === was.join()) return now
            }`)
          if (!at) throw new Error(`no click on ${selector}: Safari is not in front, or its page never stands still`)
          const [x, y] = at.map(Math.round)
          await session('POST', '/actions', { actions: [{ type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', x, y, origin: 'viewport' }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] }] })
        },
        close: () => run('localStorage.clear()'),
      }
    },
    async close() { await call('DELETE', `/session/${sessionId}`); driver.kill() },
  }
}
