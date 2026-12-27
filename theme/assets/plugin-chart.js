// The plugin `chart`: draws bars over the table of a `<div data-chart>`. Without it, the reader keeps the table.
(() => {
  // Text of the page goes into `textContent` only, never into markup.
  const line = (parent, name, text) => {
    const element = document.createElement('div')
    element.className = name
    element.textContent = text
    parent.append(element)
    return element
  }

  // A slot is outside the article.
  for (const box of document.querySelectorAll('.article div[data-chart]')) {
    const table = box.querySelector('table')
    // Already drawn, when one box is inside another.
    if (!table || table.hidden) continue
    for (const br of table.querySelectorAll('br')) br.after(' ')
    const texts = rows => [...rows].map(row => [...row.cells].map(cell => cell.textContent.trim()))
    const head = texts(table.tHead?.rows ?? [])
    const rows = texts(table.rows).slice(head.length)
    const numbers = rows.map(cells => cells.length === 2 && /^\d+(\.\d+)?$/.test(cells[1]) ? Number(cells[1]) : NaN)
    // Anything else than a label and a number on each row would be lost, so the table stays.
    if (!rows.length || !numbers.every(Number.isFinite)) continue

    const largest = numbers.reduce((a, b) => Math.max(a, b)) || 1
    const chart = document.createElement('div')
    chart.className = 'hd-chart'
    const label = cells => cells.filter(Boolean).join(': ')
    for (const cells of head) if (label(cells)) line(chart, 'hd-chart-head', label(cells))
    rows.forEach((cells, i) => {
      line(chart, 'hd-chart-label', label(cells))
      line(chart, 'hd-chart-bar', '').style.width = `${numbers[i] / largest * 100}%`
    })
    // Around a table of Markdown is a region that scrolls and has the name "Table".
    const whole = table.parentElement.matches('.hd-table') ? table.parentElement : table
    whole.before(chart)
    whole.hidden = table.hidden = true
  }
})()
