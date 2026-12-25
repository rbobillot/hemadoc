#!/usr/bin/env node
// A complete theme in one file: content.json in, HTML out. Node 22.18 or newer runs it as it is.
// Usage: node build.ts SITE_DIR
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'

// The parts of the contract this theme reads.
type Source = { path: string; start: number; url: string }
type Snippet = { id: string; language: string; html: string; source: Source | null }
type Part = { kind: string; html: string; id: string; nested: boolean; text: string }
type Section = { heading?: Part; parts: Part[] }
type Page = { id: string; path: string; title: string; html: string; parts?: Part[]; snippets: Snippet[] }
type Group = { title: string; items: { title: string; page: string }[] }
type Site = { schema: number; navigation: Group[]; pages: Page[]; scripts?: string[] }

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

// An article comes as `parts`, in order. A code block gets a card; every other part, also of a kind
// this theme does not know, is drawn by its `html`.
const part = (page: Page, { kind, id, html }: Part): string => {
  const found = kind === 'snippet' && page.snippets.find(s => s.id === id)
  return found ? snippet(found) : html
}

// A section starts at each heading that no element is around, so wrapping one keeps the HTML balanced.
// The first section is what comes before any of them.
const sections = (page: Page): Section[] => {
  if (page.html && !page.parts?.length) throw new Error(`${page.path} has no \`parts\`: build the site with a newer hemadoc`)
  const all: Section[] = [{ parts: [] }]
  for (const found of page.parts ?? []) {
    if (found.kind === 'heading' && !found.nested) all.push({ heading: found, parts: [] })
    else all[all.length - 1].parts.push(found)
  }
  return all
}

const article = (page: Page, all: Section[]): string => all.map(({ heading, parts }) => {
  const inside = parts.map(found => part(page, found)).join('')
  return heading ? `<section>${heading.html}${inside}</section>` : inside
}).join('')

// What a search box needs of each section, taken from the plain `text` of its parts: escape it to show it.
const index = (page: Page, all: Section[]) => all.map(({ heading, parts }) => ({
  page: page.id,
  href: url('index.html', page.path) + (heading ? `#${encodeURIComponent(heading.id)}` : ''),
  title: heading ? heading.text : page.title,
  text: parts.map(found => found.kind === 'title' ? '' : found.text).filter(Boolean).join(' '),
}))

const menu = (from: Page): string => site.navigation.map(group => `<h2>${escape(group.title)}</h2><ul>${group.items
  .map(item => `<li><a href="${url(from.path, pages.get(item.page)!.path)}">${escape(item.title)}</a></li>`).join('')}</ul>`).join('')

// Empty unless the build allows the scripts of the repository. They are classic scripts, in order.
const scripts = (from: Page): string => (site.scripts ?? []).map(path => `<script defer src="${url(from.path, path)}"></script>`).join('')

const search: object[] = []
for (const page of site.pages) {
  const all = sections(page)
  for (const entry of index(page, all)) search.push(entry)
  const file = join(dir, page.path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.title)}</title><link rel="stylesheet" href="${url(page.path, 'theme.css')}">${scripts(page)}
<nav>${menu(page)}</nav>
<main><h1>${escape(page.title)}</h1>${article(page, all)}</main></html>
`)
}
writeFileSync(join(dir, 'search.json'), JSON.stringify(search))
writeFileSync(join(dir, 'theme.css'), `body { display: grid; grid-template-columns: 14rem minmax(0, 44rem); gap: 3rem; margin: 2rem; font: 1rem/1.6 system-ui }
nav h2 { font-size: .9rem } nav ul { padding: 0; list-style: none } pre { overflow: auto; padding: 1rem }
.hd-code { margin: 1.5rem 0; border: 1px solid #ccc } .hd-code figcaption { padding: .3rem 1rem; border-bottom: 1px solid #ccc; background: #eee }
.hd-code pre { margin: 0; background: #f4f4f4 }
.tok-keyword { color: #6b2fa8 } .tok-string { color: #1b6b42 } .tok-comment { color: #5b6468 }
@media (max-width: 50rem) { body { display: block } }
`)
console.log(`Drew ${site.pages.length} pages in ${dir}`)
