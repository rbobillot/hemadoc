#!/usr/bin/env node
// A complete theme in one file: content.json in, HTML out. Node 22.18 or newer runs it as it is.
// Usage: node build.ts SITE_DIR
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'

// The parts of the contract this theme reads.
type Source = { path: string; start: number; url: string }
type Snippet = { id: string; language: string; html: string; source: Source | null }
type Page = { id: string; path: string; title: string; html: string; snippets: Snippet[] }
type Group = { title: string; items: { title: string; page: string }[] }
type Site = { schema: number; navigation: Group[]; pages: Page[] }

const dir = process.argv[2] ?? '_site'
const site: Site = JSON.parse(readFileSync(join(dir, 'content.json'), 'utf8'))
if (site.schema !== 1) throw new Error(`This theme reads schema 1, not ${site.schema}`)

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escape = (text: string): string => text.replace(/[&<>"]/g, c => entities[c])
const url = (from: string, to: string): string => posix.relative(posix.dirname(from), to).split('/').map(encodeURIComponent).join('/')
const pages = new Map(site.pages.map(page => [page.id, page]))

// `page.html` is already safe. Everything else is plain text and must be escaped. An article can write a
// `figure` of its own, but no `hd-` class: the look of a card, with its source link, hangs on that alone.
const snippet = ({ language, html, source }: Snippet): string => `<figure class="hd-code">
  <figcaption>${escape(language)}${source ? ` <a href="${escape(source.url)}">${escape(source.path)}:${source.start}</a>` : ''}</figcaption>
  <pre><code>${html}</code></pre></figure>`

const article = (page: Page): string => page.html.replace(/<hd-snippet data-id="(s\d+)">.*?<\/hd-snippet>/gs,
  (whole: string, id: string) => { const found = page.snippets.find(s => s.id === id); return found ? snippet(found) : whole })

const menu = (from: Page): string => site.navigation.map(group => `<h2>${escape(group.title)}</h2><ul>${group.items
  .map(item => `<li><a href="${url(from.path, pages.get(item.page)!.path)}">${escape(item.title)}</a></li>`).join('')}</ul>`).join('')

for (const page of site.pages) {
  const file = join(dir, page.path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.title)}</title><link rel="stylesheet" href="${url(page.path, 'theme.css')}">
<nav>${menu(page)}</nav>
<main><h1>${escape(page.title)}</h1>${article(page)}</main></html>
`)
}
writeFileSync(join(dir, 'theme.css'), `body { display: grid; grid-template-columns: 14rem minmax(0, 44rem); gap: 3rem; margin: 2rem; font: 1rem/1.6 system-ui }
nav h2 { font-size: .9rem } nav ul { padding: 0; list-style: none } pre { overflow: auto; padding: 1rem }
.hd-code { margin: 1.5rem 0; border: 1px solid #ccc } .hd-code figcaption { padding: .3rem 1rem; border-bottom: 1px solid #ccc; background: #eee }
.hd-code pre { margin: 0; background: #f4f4f4 }
.tok-keyword { color: #6b2fa8 } .tok-string { color: #1b6b42 } .tok-comment { color: #5b6468 }
@media (max-width: 50rem) { body { display: block } }
`)
console.log(`Drew ${site.pages.length} pages in ${dir}`)
