// The plugin `playground`: the code card in a `<div data-playground>` becomes an editor, which the
// engine of the project checks in a worker. Without an engine that loads, the card stays as it is.
// Everything an engine returns is text: nothing of it is ever read as HTML.
{
  const script = document.currentScript
  const workerAt = new URL('playground-worker.js', script.src)
  const engineAt = new URL(script.dataset.hdEngine, location.href).href
  const make = (tag, className, text) => {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text) element.textContent = text
    return element
  }
  const button = (text, press, className) => {
    const element = make('button', className, text)
    element.type = 'button'
    element.addEventListener('click', press)
    return element
  }

  // ---- One worker for the page, and one question at a time, so that the time of each is its own.
  let worker, busy = false, asked = 0
  const waiting = new Map()
  const end = () => {
    worker?.terminate()
    worker = null
  }
  // A worker that answers, also that it failed, lives on. One that is late is ended.
  // An answer has the number of its question: the engine can send messages of its own.
  const ask = (message, seconds) => new Promise((done, fail) => {
    const number = ++asked
    const timer = setTimeout(() => { end(); fail('late') }, seconds * 1000)
    worker.onmessage = ({ data }) => {
      if (data?.number !== number) return
      clearTimeout(timer)
      data.failed ? fail('failed') : done(data)
    }
    worker.postMessage({ ...message, number })
  })
  const load = () => {
    worker = new Worker(workerAt, { type: 'module' })
    let loading = true
    // Later, an error that the engine lets fall leaves the worker alive.
    worker.onerror = event => {
      event.preventDefault()
      if (loading) worker.onmessage({ data: { number: asked, failed: true } })
    }
    return ask({ engine: engineAt }, 10).then(engine => {
      loading = false
      return engine
    }, why => {
      end()
      throw why
    })
  }
  // A newer question under the same key takes the place of the one that waits.
  const send = async (key, message, seconds, done, fail) => {
    waiting.set(key, { message, seconds, done, fail })
    if (busy) return
    busy = true
    for (const [next, job] of waiting) {
      waiting.delete(next)
      try {
        if (!worker) await load()
        job.done(await ask(job.message, job.seconds))
      } catch (why) { job.fail(why) }
    }
    busy = false
  }

  // ---- What the engine found, as far as it makes sense
  const place = (value, { from, to, line }) => {
    if (Number.isInteger(from) && Number.isInteger(to) && from >= 0 && from <= to && to <= value.length) {
      return { from, to, line: value.slice(0, from).split('\n').length, exact: true }
    }
    const lines = value.split('\n')
    if (!Number.isInteger(line) || line < 1 || line > lines.length) return {}
    const start = lines.slice(0, line - 1).reduce((sum, one) => sum + one.length + 1, 0)
    return { from: start, to: start + lines[line - 1].length, line }
  }
  const problemsIn = (value, list) => list.slice(0, 100).flatMap(one => {
    if (typeof one?.message !== 'string' || !one.message) return []
    const at = place(value, one)
    const fix = at.exact && typeof one.fix === 'string' && one.fix.length <= 100_000 ? one.fix : null
    return [{ ...at, message: one.message.slice(0, 2000), severity: one.severity === 'warning' ? 'warning' : 'error', fix }]
  })

  // ---- One editor, in the place of a card
  let count = 0
  const editor = (card, title, all) => {
    const id = ++count
    const language = card.querySelector('.language')?.textContent ?? ''
    // A language that has no engine keeps its card.
    const engine = !all.engines ? all : Object.hasOwn(all.engines, language) ? all.engines[language] : null
    if (!engine) return
    const info = { language, title }
    const original = card.querySelector('code').textContent.replace(/\n$/, '')
    const words = new Set([...card.querySelectorAll('.tok-keyword')].map(word => word.textContent.trim()))
    // Comments start as in the card, or else with the two most common marks.
    const marks = new Set([...card.querySelectorAll('.tok-comment')].flatMap(one => one.textContent.match(/^(\/\/|#|--|;|%)/)?.[0] ?? []))
    const tokens = new RegExp(`(?<comment>\\/\\*[\\s\\S]*?\\*\\/|(?<![^\\s;{(])(?:${[...marks].join('|') || '#|\\/\\/'}).*)|(?<string>"(?:\\\\.|[^"\\\\\\n])*"|(?<!\\w)'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(?<word>[\\p{L}_][\\p{L}\\p{N}_-]*)|(?<number>\\d+(?:\\.\\d+)?)`, 'gu')

    const figure = make('figure', 'code hd-play'), bar = make('figcaption'), holder = make('div', 'hd-play-editor')
    const mirror = make('pre'), code = make('code'), area = make('textarea')
    const report = make('div', 'hd-play-report'), list = make('div'), output = make('pre', 'hd-play-output')
    const about = make('p', 'hd-play-about', engine.about)
    let checked, found = [], told, timer, composing = false, worked = false, runs = 0

    const paint = () => {
      const value = area.value
      const tone = new Array(value.length).fill(''), under = new Array(value.length).fill('')
      for (const match of value.matchAll(tokens)) {
        const { comment, string, word, number } = match.groups
        const kind = comment ? 'tok-comment' : string ? 'tok-string' : number ? 'tok-number' : words.has(word) ? 'tok-keyword' : ''
        tone.fill(kind, match.index, match.index + match[0].length)
      }
      if (value === checked) for (let { from, to, severity } of found) {
        if (from === undefined) continue
        // An empty place is shown on the character beside it.
        if (from === to) value[from] && value[from] !== '\n' ? to++ : from--
        // Never between the two halves of a character.
        if (/[\udc00-\udfff]/.test(value[from])) from--
        if (/[\udc00-\udfff]/.test(value[to])) to++
        under.fill(`hd-play-${severity}`, Math.max(0, from), to)
      }
      const runs = []
      for (let start = 0, i = 1; i <= value.length; i++) {
        if (i < value.length && tone[i] === tone[start] && under[i] === under[start]) continue
        const kind = `${tone[start]} ${under[start]}`.trim(), text = value.slice(start, i)
        if (kind) {
          const span = make('span', kind)
          span.textContent = text
          runs.push(span)
        } else runs.push(text)
        start = i
      }
      const all = document.createDocumentFragment()
      for (const run of runs) all.append(run)
      code.replaceChildren(all)
    }

    // By a command of the browser, so that Undo takes it back.
    const replace = (from, to, text) => {
      area.focus()
      area.setSelectionRange(from, to)
      if (text ? document.execCommand('insertText', false, text) : from === to || document.execCommand('delete')) return
      area.setRangeText(text, from, to, 'end')
      area.dispatchEvent(new Event('input'))
    }

    // Written only when something changed, so that a screen reader speaks once.
    const tell = note => {
      const next = JSON.stringify([note, found])
      if (next === told) return
      told = next
      if (note || !found.length) return list.replaceChildren(make('p', '', note || 'No problem found.'))
      const items = make('ul')
      for (const problem of found) {
        const { from, to, line, fix, severity, message } = problem
        const item = make('li', `hd-play-${severity}`)
        const where = line ? `, line ${line}` : ''
        item.append(button(`${severity === 'warning' ? 'Warning' : 'Error'}${where}: ${message}`, () => {
          if (from !== undefined && area.value === checked) { area.focus(); area.setSelectionRange(from, to) }
        }, 'hd-play-at'))
        if (fix !== null) item.append(button('Fix', () => { if (area.value === checked) replace(from, to, fix) }, 'hd-play-fix'))
        items.append(item)
      }
      list.replaceChildren(items)
    }

    const close = () => {
      clearTimeout(timer)
      for (const part of [figure, about, report]) part.remove()
      card.hidden = false
      card.before(make('p', 'hd-play-off', 'The check is not available.'))
    }
    // An engine often fails on a half-typed text. Only one that never checked the block as written is
    // taken for broken.
    const failed = why => {
      if (!worked && area.value === original) return close()
      found = []
      paint()
      tell(why === 'late' ? 'The check took too long and was stopped.' : 'The check failed on this text.')
    }
    const check = () => {
      const value = area.value
      send(`${id} check`, { what: 'check', code: value, info }, 3, answer => {
        const list = answer.value
        worked ||= Array.isArray(list)
        if (value !== area.value) return
        if (!Array.isArray(list)) return failed()
        checked = value
        found = problemsIn(value, list)
        paint()
        tell()
      }, why => value === area.value && failed(why))
    }
    const later = () => {
      clearTimeout(timer)
      timer = setTimeout(check, 200)
    }
    const run = () => {
      // Only the last run may write: an earlier one can still be at work, on an older text.
      const mine = ++runs
      const show = text => { if (mine === runs) output.textContent = text }
      show('Running…')
      output.hidden = false
      send(`${id} run`, { what: 'run', code: area.value, info }, 10,
        answer => show(typeof answer.value?.output === 'string' ? answer.value.output.slice(0, 100_000) || '(no output)' : 'Run failed: the engine gave no output.'),
        why => show(why === 'late' ? 'The run took too long and was stopped.' : 'Run failed.'))
    }

    bar.append(make('span', 'language', language), make('span', 'hd-play-hint', '· edit me'))
    const link = card.querySelector('figcaption a')
    if (link) bar.append(link.cloneNode(true))
    if (engine.run) bar.append(button('Run', run))
    bar.append(button('Reset', () => replace(0, area.value.length, original)))
    const copy = card.querySelector('[data-do=copy]')
    if (copy) bar.append(copy.cloneNode(true))

    area.value = original
    for (const name of ['autocapitalize', 'autocomplete', 'autocorrect']) area.setAttribute(name, 'off')
    area.spellcheck = false
    area.translate = false
    area.setAttribute('aria-label', `Code to try: ${title || language}`)
    report.id = `hd:play-${id}`
    report.setAttribute('aria-live', 'polite')
    area.setAttribute('aria-describedby', report.id)
    mirror.setAttribute('aria-hidden', 'true')
    // It scrolls, so the keyboard must reach it.
    output.tabIndex = 0
    output.setAttribute('role', 'group')
    output.setAttribute('aria-label', 'Output')
    output.hidden = true
    area.addEventListener('input', () => { paint(); if (!composing) later() })
    // No check of a word that an input method is still writing.
    area.addEventListener('compositionstart', () => { composing = true; clearTimeout(timer) })
    area.addEventListener('compositionend', () => { composing = false; later() })

    // After an empty last line, the space gives it its height.
    mirror.append(code, ' ')
    holder.append(mirror, area)
    figure.append(bar, holder)
    report.append(list, output)
    card.hidden = true
    card.after(figure, ...engine.about ? [about] : [], report)
    paint()
    check()
  }

  // ---- A box: one editor, or one for each example that a heading starts
  const box = (element, engine) => {
    const cardIn = part => part.querySelector(':scope > figure.code')
    const level = [...element.children].find(child => /^H[1-6]$/.test(child.tagName))?.tagName
    const sections = []
    for (const node of level ? [...element.childNodes] : []) {
      if (node.tagName === level) {
        sections.push(make('div', 'hd-play-example'))
        node.before(sections.at(-1))
      }
      sections.at(-1)?.append(node)
    }
    const examples = sections.filter(cardIn)
    const titles = examples.map(section => section.querySelector(':scope > :is(h1, h2, h3, h4, h5, h6)').textContent.trim())
    if (!examples.length) {
      if (cardIn(element)) editor(cardIn(element), '', engine)
      return
    }
    examples.forEach((section, n) => editor(cardIn(section), titles[n], engine))
    if (examples.length < 2) return
    const label = make('label', 'hd-play-choose', 'Example '), choice = make('select')
    for (const title of titles) choice.append(make('option', '', title))
    const show = n => {
      choice.selectedIndex = n
      examples.forEach((section, i) => section.hidden = i === n ? false : 'until-found')
    }
    choice.addEventListener('change', () => show(choice.selectedIndex))
    label.append(choice)
    examples[0].before(label)
    show(0)
    // A link or a search of the browser that leads into another example opens it.
    examples.forEach((section, n) => section.addEventListener('beforematch', () => show(n)))
    const follow = () => {
      // An address such as `#%` is no text.
      let target
      try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))) } catch {}
      const n = examples.findIndex(section => section.contains(target))
      if (n < 0) return
      show(n)
      target.scrollIntoView()
    }
    addEventListener('hashchange', follow)
    follow()
  }

  // A browser starts no worker from the disk.
  const boxes = document.querySelectorAll('.article div[data-playground]')
  if (boxes.length && location.protocol !== 'file:') {
    busy = true
    load().then(
      engine => {
        busy = false
        for (const element of boxes) box(element, engine)
      },
      () => {
        for (const element of boxes) element.prepend(make('p', 'hd-play-off', 'The check is not available.'))
      })
  }
}
