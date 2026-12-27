// The plugin `awesome`: a bar above a long list of links that hides what does not match. The list is the
// HTML of the page, so without this file the reader has all of it.
(() => {
  const article = document.querySelector('.article')
  if (!article) return
  const headings = 'h1, h2, h3, h4, h5, h6'
  // Without case and accents.
  const plain = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  // The first link to the web in an item, outside its nested lists, with no text before it: null when text
  // comes first, and nothing when there is neither.
  const linkOf = node => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE && child.data.trim()) return null
      if (child.nodeType !== Node.ELEMENT_NODE || child.tagName === 'UL' || child.tagName === 'OL') continue
      if (child.tagName === 'A' && /^https?:/i.test(child.getAttribute('href'))) return child
      const found = linkOf(child)
      if (found !== undefined) return found
    }
  }
  const words = (node, out) => [...node.childNodes].filter(child => !out(child)).map(child => child.textContent).join('')

  // Each entry with its link and the headings above it.
  const entries = [], heads = []
  for (const node of article.querySelectorAll(`${headings}, li`)) {
    if (node.tagName === 'LI') {
      const link = linkOf(node)
      if (link) entries.push({ item: node, link, heads: [...heads] })
    } else {
      while (heads.length && heads.at(-1).tagName >= node.tagName) heads.pop()
      heads.push(node)
    }
  }
  if (entries.length < 2) return
  // The title of the page is no category. A theme draws it first in the article, but for a landing page,
  // which has it above. Nor is another first heading over the whole list one.
  const title = !article.classList.contains('overview') && article.firstElementChild
  const over = head => head === title || head.tagName === 'H1' && entries.every(entry => entry.heads.includes(head))
  const titles = new Set([...article.querySelectorAll('h1')].filter(over))
  for (const entry of entries) entry.heads = entry.heads.filter(head => !titles.has(head))

  // The entries under each heading, and how deep it stands.
  const counts = new Map(), depths = new Map()
  for (const entry of entries) for (const [depth, head] of entry.heads.entries()) {
    counts.set(head, (counts.get(head) ?? 0) + 1)
    depths.set(head, depth)
  }
  const categories = [...article.querySelectorAll(headings)].filter(head => counts.has(head))
  const listOf = item => {
    let list
    for (let at = item.parentElement; at !== article; at = at.parentElement) if (at.tagName === 'UL' || at.tagName === 'OL') list = at
    return list ?? item
  }
  // The list area: from the first category, or the first list, to the end of the last list.
  const firstList = listOf(entries[0].item), last = listOf(entries.at(-1).item)
  const after = (a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
  let start = categories.length && after(categories[0], firstList) ? categories[0] : firstList
  // The bar is not put inside a fold, a list, a quote or a table, where it would be out of sight or out of place.
  for (let at = start; at !== article; at = at.parentElement) if (at.matches('details, ul, ol, blockquote, table')) start = at

  // What a filter may hide: in the area, all that is beside the way to an entry or to a heading.
  const holders = new Set()
  for (const node of [...entries.map(entry => entry.item), ...article.querySelectorAll(headings)]) {
    for (let at = node.parentElement; at !== article && !holders.has(at); at = at.parentElement) holders.add(at)
  }
  const hideable = []
  // In the order of the page, so that each element is seen once and none is compared with another.
  let within = false
  const walk = node => {
    for (const child of node.children) {
      // A summary is shown exactly when its fold is.
      if (child.tagName === 'SUMMARY') continue
      if (child === start) within = true
      // In an item, what is no list of entries is its own text.
      if (within && (node.tagName !== 'LI' || holders.has(child))) hideable.push(child)
      if (holders.has(child)) walk(child)
      if (child === last) within = false
    }
  }
  walk(article)

  const make = (tag, name, text) => {
    const element = document.createElement(tag)
    if (name) element.className = name
    if (text) element.textContent = text
    return element
  }
  const number = count => count.toLocaleString('en')
  const bar = make('div', 'hd-awesome'), label = make('label', '', 'Search this list'), input = make('input'), select = make('select')
  const status = make('p', 'hd-awesome-count'), none = make('div', 'hd-awesome-none'), clear = make('button', '', 'Clear the filter')
  input.type = 'search'
  input.autocomplete = 'off'
  input.spellcheck = false
  label.append(input)
  select.setAttribute('aria-label', 'Category')
  select.append(new Option('All categories', ''))
  // As the outline has it: a heading written as HTML leads there with an empty element inside.
  const idOf = head => head.id || head.querySelector(':scope > span[id]:empty')?.id
  // A heading without an id has no place in an address.
  const byId = new Map(categories.filter(idOf).map(head => [idOf(head), head]))
  for (const [id, head] of byId) {
    select.append(new Option(`${'\u00a0\u00a0\u00a0'.repeat(depths.get(head))}${words(head, child => child.classList?.contains('hd-anchor')).trim()} (${number(counts.get(head))})`, id))
  }
  status.setAttribute('role', 'status')
  clear.type = 'button'
  none.append(make('p', '', 'No entry matches.'), clear)
  none.hidden = true
  bar.append(label)
  if (byId.size) bar.append(select)
  bar.append(status, none)

  // The words of an entry are read once, at the first filter.
  const headText = new Map()
  const wordsOf = entry => entry.words ??= plain([
    words(entry.item, child => child.tagName === 'UL' || child.tagName === 'OL'), entry.link.getAttribute('href'),
    ...entry.heads.map(head => headText.get(head) ?? headText.set(head, words(head, child => child.classList?.contains('hd-anchor'))).get(head)),
  ].join('\n'))

  // The folds that a filter opened, and those the reader has opened or closed since, which are left alone.
  const opened = new Set(), held = new Set()
  let filtered = false, waiting
  const apply = () => {
    clearTimeout(waiting)
    waiting = 0
    const terms = plain(input.value).split(/\s+/).filter(Boolean), category = byId.get(select.value)
    filtered = terms.length > 0 || !!category
    const found = filtered ? entries.filter(entry => (!category || entry.heads.includes(category)) && terms.every(term => wordsOf(entry).includes(term))) : entries
    const shown = new Set()
    if (filtered) for (const entry of found) for (const node of [entry.item, ...entry.heads]) {
      for (let at = node; at !== article && !shown.has(at); at = at.parentElement) shown.add(at)
    }
    // A fold that hides a match opens, and closes again with the filter.
    for (const fold of opened) if (!shown.has(fold)) { fold.open = false; opened.delete(fold) }
    if (!filtered) held.clear()
    for (const node of shown) if (node.tagName === 'DETAILS' && !node.open && !held.has(node)) { node.open = true; opened.add(node) }
    for (const node of hideable) {
      if (filtered && !shown.has(node)) node.classList.add('hd-awesome-off')
      else if (node.classList.contains('hd-awesome-off')) {
        node.classList.remove('hd-awesome-off')
        // As the page was, to the letter.
        if (!node.className) node.removeAttribute('class')
      }
    }
    const total = `${number(entries.length)} entries`
    status.textContent = filtered ? `${number(found.length)} of ${total}` : total
    none.hidden = found.length > 0
    // The outline looks again at which section is on the screen.
    dispatchEvent(new Event('scroll'))
  }
  const remember = () => {
    const url = new URL(location.href)
    for (const [key, value] of [['q', input.value.trim()], ['in', select.value]]) value ? url.searchParams.set(key, value) : url.searchParams.delete(key)
    // Browsers limit how often a page may do this.
    try { if (url.href !== location.href) history.replaceState(history.state, '', url) } catch {}
  }
  const change = () => { apply(); remember() }
  const reset = () => {
    input.value = ''
    select.value = ''
    change()
  }
  // Not at each key: the list is long, and a screen reader tells each new count.
  input.addEventListener('input', () => { clearTimeout(waiting); waiting = setTimeout(change, 200) })
  select.addEventListener('change', change)
  clear.addEventListener('click', () => { reset(); input.focus() })

  article.addEventListener('click', event => {
    const summary = event.target.closest?.('summary')
    if (!filtered || !summary) return
    held.add(summary.parentElement)
    opened.delete(summary.parentElement)
  })

  const read = () => {
    const asked = new URLSearchParams(location.search)
    input.value = asked.get('q') ?? ''
    select.value = byId.has(asked.get('in')) ? asked.get('in') : ''
    apply()
  }
  start.before(bar)
  read()
  // Back and forward change the address alone.
  addEventListener('popstate', read)

  // Show all before going to something that is hidden. The answer is whether something was.
  const reveal = target => {
    if (!target?.closest('.hd-awesome-off')) return false
    reset()
    return true
  }
  const named = hash => {
    // An address such as `#%` is no text.
    try { return document.getElementById(decodeURIComponent(hash.slice(1))) } catch { return null }
  }
  // Before the browser follows a link, so that it finds the place and goes there by itself.
  document.addEventListener('click', event => {
    // Not when it goes to another tab of the browser, or nowhere.
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const link = event.target.closest?.('a[href]')
    if (!link) return
    // Words typed a moment ago: going to a heading reads the address again, so they are in it first. Not at
    // the `change` of the field, which comes as the button goes down and would move the link away.
    if (waiting) change()
    if (link.hash && link.href.split('#')[0] === location.href.split('#')[0]) reveal(named(link.hash))
  })
  addEventListener('hashchange', () => {
    const target = named(location.hash)
    if (reveal(target)) target.scrollIntoView()
  })
  const target = named(location.hash)
  reveal(target)
  // The browser went to the heading before the bar and the filter moved it.
  if (target && performance.getEntriesByType('navigation')[0]?.type === 'navigate') target.scrollIntoView()
})()
