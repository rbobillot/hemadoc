#!/usr/bin/env bun
// A picture or an animation of a built site, for a pull request.
// Usage: scripts/capture.mjs STEPS.mjs SITE OUT.png|OUT.gif
//   SITE is a folder that `hemadoc build` wrote, or the address of `hemadoc serve`.
//   STEPS.mjs says where to look and what to do. Run the same file on two sites for a before and an after:
//
//     export const view = { page: 'docs/a.html', width: 1100, height: 700, mode: 'dark' }
//     export default async ({ tab, open, say, click, wait }) => {
//       await say('Press / to search')
//       await tab.key('/', 'Slash', 191, '/')
//       await wait(800)
//     }
//
// A .png is taken after the last step, at twice the size; `crop: '.sidebar'` in the view cuts it to
// one element. A .gif shows every step.
// Needs Chromium, and ffmpeg for a .gif.
import './stop-on-error.mjs'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { launch } from './browser.mjs'

const [steps, site, out] = process.argv.slice(2)
if (!/\.(png|gif)$/.test(out ?? '')) throw new Error('usage: scripts/capture.mjs STEPS.mjs SITE OUT.png|OUT.gif')
const { view = {}, default: run = async () => {} } = await import(pathToFileURL(resolve(steps)))
const { page = 'index.html', width = 1100, height = 700, mode = 'light', crop } = view
const moving = out.endsWith('.gif')

// From a folder, the pages get an address of their own: some features don't work from the disk.
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' }
const server = createServer((request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname)
    const body = readFileSync(join(site, path.endsWith('/') ? path + 'index.html' : path))
    response.writeHead(200, { 'content-type': types[extname(path) || '.html'] ?? 'text/plain' }).end(body)
  } catch { response.writeHead(404).end() }
})
let host = site
if (!/^https?:/.test(site)) {
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  host = `http://127.0.0.1:${server.address().port}`
}

const wait = ms => new Promise(done => setTimeout(done, ms))
const browser = await launch()
const tab = await browser.tab({ width, height, mode, phone: width < 500 })
await tab.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: moving ? 1 : 2, mobile: width < 500 })
// The driver asks for less motion. Here motion is the subject.
if (moving) await tab.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: mode }] })
const open = async page => {
  await tab.open(host.replace(/\/?$/, '/') + page)
  const status = await tab.evaluate(`return performance.getEntriesByType('navigation')[0].responseStatus`)
  if (status !== 200) throw new Error(`${page} in ${site}: ${status}`)
}
await open(page)

// The caption and the pointer lie in the top layer, above an open dialog. The page's policy allows styles set by script.
const overlay = code => tab.evaluate(`
  let layer = document.getElementById('hd:capture')
  if (!layer) {
    layer = document.createElement('div')
    layer.id = 'hd:capture'
    layer.popover = 'manual'
    Object.assign(layer.style, { position: 'fixed', inset: 0, width: 'auto', height: 'auto', margin: 0, padding: 0, border: 0, background: 'none', pointerEvents: 'none', overflow: 'hidden' })
    const text = document.createElement('div'), dot = document.createElement('div')
    Object.assign(text.style, { position: 'absolute', left: '50%', bottom: '24px', transform: 'translateX(-50%)', padding: '8px 16px', borderRadius: '8px', background: '#111d', color: '#fff', font: '600 16px system-ui', whiteSpace: 'nowrap' })
    Object.assign(dot.style, { position: 'absolute', width: '22px', height: '22px', margin: '-11px', borderRadius: '50%', background: '#f59e0b99', border: '2px solid #b45309', boxSizing: 'border-box', transition: 'left .3s, top .3s', left: '50%', top: '50%' })
    text.hidden = dot.hidden = true
    layer.append(text, dot)
    document.body.append(layer)
  }
  if (layer.matches(':popover-open')) layer.hidePopover()
  layer.showPopover()
  const [text, dot] = layer.children
  ${code}`)
const say = text => overlay(`text.textContent = ${JSON.stringify(text)}; text.hidden = !text.textContent`)
const click = async selector => {
  const box = await tab.evaluate(`const { x, y, width, height } = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [x + width / 2, y + height / 2]`)
  await overlay(`dot.hidden = false; dot.getBoundingClientRect(); dot.style.left = '${box[0]}px'; dot.style.top = '${box[1]}px'`)
  await wait(400)
  await tab.click(selector)
}

const shoot = async (options = {}) => Buffer.from((await tab.send('Page.captureScreenshot', { format: 'png', ...options })).data, 'base64')
const frames = []
let filming = moving
const film = (async () => {
  while (filming) {
    await wait(40)
    // A page that is replaced during the screenshot fails or never answers: take the next one.
    const at = Date.now(), data = await Promise.race([shoot().catch(() => {}), wait(1000)])
    if (!data) continue
    if (!frames.length || !data.equals(frames.at(-1).data)) frames.push({ at, data })
  }
})()
try {
  await run({ tab, open, say, click, wait })
} finally {
  filming = false
  await film
}

if (moving) {
  const folder = mkdtempSync(join(tmpdir(), 'hemadoc-capture-'))
  const end = Date.now()
  const list = frames.map(({ at, data }, i) => {
    writeFileSync(join(folder, `${i}.png`), data)
    return `file '${i}.png'\nduration ${((frames[i + 1]?.at ?? end) - at) / 1000}\n`
  })
  // ffmpeg ignores the duration of the last entry unless the file is named again.
  writeFileSync(join(folder, 'list'), list.join('') + `file '${frames.length - 1}.png'\n`)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', join(folder, 'list'), '-vf', 'fps=12,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', resolve(out)], { stdio: 'inherit' })
  rmSync(folder, { recursive: true })
} else {
  const clip = crop && await tab.evaluate(`const { x, y, width, height } = document.querySelector(${JSON.stringify(crop)}).getBoundingClientRect(); return { x: x + scrollX, y: y + scrollY, width, height, scale: 1 }`)
  writeFileSync(out, await shoot(clip ? { clip, captureBeyondViewport: true } : {}))
}
await browser.close()
console.log(`${out}: ${Math.ceil(statSync(out).size / 1024)} KB${moving ? `, ${frames.length} different frames` : ''}`)
process.exit()
