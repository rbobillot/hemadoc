// A bar chart drawn from a table. In Markdown, put `<div data-chart>` around a table with a label and
// a number on each row. Without this script, the reader keeps the table.

// The braces keep these names to this file: all the scripts of a page share the names outside them.
{
  // Text of the page goes into `textContent` only, never into markup.
  const line = (parent, text) => {
    const element = document.createElement('div')
    element.textContent = text
    parent.append(element)
    return element
  }

  for (const box of document.querySelectorAll('[data-chart]')) {
    const table = box.querySelector('table')
    // Already drawn, when one box is inside another.
    if (!table || table.hidden) continue
    const texts = rows => [...rows].map(row => [...row.cells].map(cell => cell.textContent.trim()))
    const head = texts(table.tHead?.rows ?? [])
    const rows = texts(table.rows).slice(head.length)
    const numbers = rows.map(cells => cells.length === 2 && cells[1] ? Number(cells[1]) : NaN)
    // Anything else than a label and a number on each row would be lost, so the table stays.
    if (!rows.length || !numbers.every(number => number >= 0 && number < Infinity)) continue

    const largest = numbers.reduce((a, b) => Math.max(a, b)) || 1
    const chart = document.createElement('div')
    for (const cells of head) line(chart, cells.join(': ')).style.fontWeight = 'bold'
    rows.forEach((cells, i) => {
      line(chart, cells.join(': ')).style.marginTop = '8px'
      // A border and not a background, which browsers leave out on paper. The colour variable follows
      // a change of mode. The page policy refuses a `style` attribute in markup, but not this.
      Object.assign(line(chart, '').style, { width: `${numbers[i] / largest * 100}%`, borderTop: '14px solid var(--accent, currentColor)', borderRadius: '3px' })
    })
    table.before(chart)
    table.hidden = true
  }
}
