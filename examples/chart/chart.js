// A bar chart drawn from a table. In Markdown, put `<div data-chart>` around a table with a label and
// a number on each row. Without this script, the reader keeps the table.
const NS = 'http://www.w3.org/2000/svg'
// Text of the page goes into `textContent` only, never into markup.
const draw = (parent, name, attributes, text = '') => {
  const element = document.createElementNS(NS, name)
  for (const key in attributes) element.setAttribute(key, attributes[key])
  element.textContent = text
  parent.append(element)
  return element
}

for (const box of document.querySelectorAll('[data-chart]')) {
  const table = box.querySelector('table')
  if (!table?.tBodies[0]) continue
  const rows = [...table.tBodies[0].rows].map(row => [row.cells[0].textContent.trim(), row.cells[1]?.textContent.trim()])
  // A table that is not all numbers stays a table.
  if (!rows.every(([, value]) => value && Number(value) >= 0 && Number.isFinite(Number(value)))) continue
  const largest = Math.max(...rows.map(([, value]) => Number(value))) || 1
  const title = table.tHead?.rows[0].cells[1]?.textContent.trim() ?? 'Chart'
  // Sizes in percent follow the width of the page and of the paper, and need no measure, so a chart in
  // a hidden tab is right too. `currentColor` and the colour variables follow a change of mode.
  const svg = draw(box, 'svg', { role: 'img', 'aria-label': `${title}: ${rows.map(row => row.join(' ')).join(', ')}` })
  // The presets draw every `svg` as a small icon, so set the size and the paint on the element. From a
  // script this works: the page policy refuses a `style` attribute only when it comes with the markup.
  Object.assign(svg.style, { width: '100%', height: `${rows.length * 28}px`, fill: 'currentColor', stroke: 'none' })
  rows.forEach(([label, value], i) => {
    const width = 55 * value / largest, y = i * 28
    draw(svg, 'text', { x: 0, y: y + 19 }, label)
    // Set from the script: the page policy allows no `style` attribute.
    draw(svg, 'rect', { x: '30%', y: y + 6, width: `${width}%`, height: 16, rx: 3 }).style.fill = 'var(--accent, currentColor)'
    draw(svg, 'text', { x: `${31 + width}%`, y: y + 19 }, value)
  })
  table.hidden = true
}
