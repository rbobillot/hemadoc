// The plugin `timeline`: a button that turns the order of the list in a `<div data-timeline>` around.
// Without JavaScript, the reader keeps the list as written.
// It looks in the article only: a banner or a footer can keep the name, and stays as it is.

// The braces keep these names to this file: all the scripts of a page share the names outside them.
{
  for (const list of document.querySelectorAll('.article div[data-timeline] > :is(ul, ol)')) {
    if (list.children.length < 2) continue
    const button = document.createElement('button')
    button.type = 'button'
    // An article can't write an `hd-` class, so none can pose as this button.
    button.className = 'hd-timeline-order'
    button.textContent = 'Reverse the order'
    button.setAttribute('aria-pressed', 'false')
    button.addEventListener('click', () => {
      list.append(...[...list.children].reverse())
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'))
    })
    list.before(button)
  }
}
