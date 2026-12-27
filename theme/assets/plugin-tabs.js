// The plugin `tabs`: splits a `<div data-tabs>` at its headings. Without it, the reader has plain sections.
(() => {
  // Each panel, and what opens it. The answer is whether it was closed.
  const panels = new Map()
  const make = (tag, role, id) => {
    const element = document.createElement(tag)
    element.setAttribute('role', role)
    // No author can write an id that starts so.
    if (id) element.id = 'hd:' + id
    return element
  }

  // The anchors in a node that holds nothing else, such as `<a name="x"></a>` on a line before a heading.
  const anchors = node => {
    const held = node.tagName === 'P' ? [...node.children] : [node]
    return !node.textContent.trim() && held.every(a => a.tagName === 'A' && !a.href && !a.children.length) ? held : null
  }

  for (const box of document.querySelectorAll('.article div[data-tabs]')) {
    const nodes = [...box.childNodes], solid = nodes.filter(node => node.nodeType !== Node.TEXT_NODE || node.data.trim())
    const first = solid.find(node => !anchors(node))
    if (!/^H[1-6]$/.test(first?.tagName)) continue
    const heads = nodes.filter(node => node.tagName === first.tagName)
    // A tab without a name could not be told from another.
    if (heads.length < 2 || !heads.every(head => head.textContent.trim())) continue

    // As in the outline: a line break is a space.
    for (const head of heads) for (const br of head.querySelectorAll('br')) br.after(' ')

    // An anchor right before a heading means that heading, so it goes in there.
    let waiting = []
    for (const node of solid) {
      const held = anchors(node)
      if (held) for (const a of held) waiting.push(a)
      else {
        if (node.tagName === first.tagName) for (const a of waiting.reverse()) node.prepend(a)
        waiting = []
      }
    }

    const row = make('div', 'tablist'), split = document.createDocumentFragment()
    row.className = 'hd-tab-row'
    const tabs = [], sections = []
    split.append(row)
    for (const node of nodes) {
      if (node.tagName === first.tagName) {
        const number = panels.size + 1
        const tab = make('button', 'tab', `tab-${number}`), section = make('div', 'tabpanel', `panel-${number}`)
        tab.type = 'button'
        tab.textContent = node.textContent.trim()
        tab.setAttribute('aria-controls', section.id)
        section.setAttribute('aria-labelledby', tab.id)
        section.className = 'hd-tab-panel'
        node.classList.add('hd-tab-heading')
        const n = tabs.length
        panels.set(section, () => show(n))
        tabs.push(tab)
        sections.push(section)
        row.append(tab)
        split.append(section)
      }
      // An anchor may be in its heading by now.
      if (node.parentNode === box) sections.at(-1)?.append(node)
    }

    const set = (n, on) => {
      tabs[n].setAttribute('aria-selected', on)
      tabs[n].tabIndex = on ? 0 : -1
      // The search of the browser looks into a panel that is hidden so, where it knows the word.
      sections[n].hidden = on ? false : 'until-found'
      // What is hidden so is still a place for the Tab key and for a screen reader, but an empty one.
      if (on) sections[n].tabIndex = 0
      else sections[n].removeAttribute('tabindex')
      sections[n].ariaHidden = on ? null : 'true'
    }
    let open = 0
    const show = n => {
      if (n === open) return false
      set(open, false)
      set(open = n, true)
      // The outline looks again at which section is on the screen.
      dispatchEvent(new Event('scroll'))
      return true
    }
    tabs.forEach((_, n) => set(n, n === 0))
    // Once, when all is ready: the browser looks at the page again after each change in it.
    box.append(split)
    row.addEventListener('click', event => { if (event.target !== row) show(tabs.indexOf(event.target)) })
    row.addEventListener('keydown', event => {
      const to = { ArrowLeft: open - 1, ArrowRight: open + 1, Home: 0, End: tabs.length - 1 }[event.key]
      // With another key held it is the browser's, such as Alt and an arrow to go back.
      if (to === undefined || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      show((to + tabs.length) % tabs.length)
      tabs[open].focus()
    })
  }

  // Open every tab and fold around `target`. The answer is whether one was closed. The browser opens folds
  // too, but may stop once a tab has opened.
  const reveal = target => {
    let closed = false
    for (let at = target, inner; at; inner = at, at = at.parentElement) {
      if (panels.get(at)?.()) closed = true
      if (at.tagName === 'DETAILS' && !at.open && inner && inner.tagName !== 'SUMMARY') closed = at.open = true
    }
    // A heading that is in sight is below the tabs, which may take several lines. Stop where they start.
    if (target?.closest('.hd-tab-heading')) {
      const row = target.closest('[data-tabs]').querySelector('.hd-tab-row')
      target.style.scrollMarginTop = `${target.getBoundingClientRect().top - row.getBoundingClientRect().top}px`
    }
    return closed
  }
  const named = hash => {
    // An address such as `#%` is no text.
    try { return document.getElementById(decodeURIComponent(hash.slice(1))) } catch { return null }
  }
  // The browser found words in a panel. It may tell only the innermost one.
  document.addEventListener('beforematch', event => reveal(event.target))
  // Before the browser follows a link, so that it finds the place open and goes there by itself.
  document.addEventListener('click', event => {
    // Not when it goes to another tab of the browser, or nowhere.
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const link = event.target.closest?.('a[href]')
    if (link?.hash && link.href.split('#')[0] === location.href.split('#')[0]) reveal(named(link.hash))
  })
  addEventListener('hashchange', () => {
    const target = named(location.hash)
    if (reveal(target)) target.scrollIntoView()
  })
  const target = named(location.hash)
  reveal(target)
  // After a reload, or on the way back, the browser returns to where the reader was.
  if (target?.closest('.hd-tab-panel') && performance.getEntriesByType('navigation')[0]?.type === 'navigate') target.scrollIntoView()
})()
