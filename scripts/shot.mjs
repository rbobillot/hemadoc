#!/usr/bin/env bun
// Screenshots of a built site: desktop and phone, light and dark.
// Usage: scripts/shot.mjs SITE_DIR OUT_DIR PAGE...   (PAGE like index.html or docs/a.html)
// Needs Chromium; set CHROMIUM to use another binary. No package to install: it speaks the
// DevTools protocol over the WebSocket built into Bun.
import './stop-on-error.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { launch } from './browser.mjs'

const [site, out, ...pages] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const browser = await launch()
for (const page of pages) {
  for (const [device, width, height] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
    for (const mode of ['light', 'dark']) {
      const tab = await browser.tab({ width, height, mode, phone: device === 'phone' })
      await tab.open('file://' + resolve(site, page))
      const { data } = await tab.send('Page.captureScreenshot', { format: 'png' })
      const name = `${out}/${page.replace(/\.html$/, '').replaceAll('/', '-')}-${device}-${mode}.png`
      writeFileSync(name, Buffer.from(data, 'base64'))
      console.log(name)
      await tab.close()
    }
  }
}
await browser.close()
