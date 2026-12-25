# Themes

A theme decides how a site looks. Choose a built-in preset, change it with CSS, or write your own.

To shape a site while you look at it, run [`hemadoc serve`](preview.md):

```sh
hemadoc serve                                      # a built-in preset
hemadoc serve --theme "node my-theme/build.mjs"    # your own theme, in any language
```

Save a page, the configuration or a file of your theme, and the open page reloads.

## Presets

Choose a preset in `hemadoc.toml`:

```toml
[theme]
preset = "paper"
palette = "violet"
```

| Option | Values | Default |
|---|---|---|
| `preset` | `grove`: cards and dark code. `paper`: serif text, one quiet column. `none`: only `content.json`, the copied files and [the files for agents](agents.md#files-an-agent-can-read) | `grove` |
| `palette` | `green`, `violet`, `ember`, `crimson` | `green` |
| `landing` | `hero`: title, cards, then the README. `readme`: the README alone, good when it opens with a banner | `hero` |
| `logo` | An image in the repository, for the header and the browser tab | The first letter of the title; `paper` shows it in the tab only |
| `css` | A `.css` file in the repository, loaded after the preset's own | None |

Each palette has a light and a dark side. The reader's system decides, and a button in the header overrides it.

## Browsers

The presets are made for Chrome and Edge 123, Firefox 127, Safari 17.5 and newer, on computers and phones.

An older browser that lacks the CSS function `light-dark()` gets one plain light page: no palette, no dark mode, and the mode button changes nothing. A phone browser without popover support (before Chrome 114, Firefox 125 or Safari 17) shows the list of pages in the page, with no menu button. Before Firefox 127, "Copy for an agent" shows the text to copy instead of copying it.

These versions come from [caniuse](https://caniuse.com/), not from a run in each old browser. The site test takes `light-dark()` away in a current browser and checks that the page can still be read.

## Change the look with CSS

```toml
[theme]
logo = "docs/assets/logo.svg"
css = "docs/assets/site.css"
```

Colours are custom properties, listed at the top of [site.css](../theme/assets/site.css). To change one in both modes:

```css
:root[data-palette] { --accent: light-dark(#04506d, #7ed0e6) }
```

Class names can change between versions. Only this one file is copied: images, fonts and other stylesheets it names are not, and web fonts do not load.

## Write your own

A theme is a program that reads `content.json` and writes HTML, in any language. It gets the folder of the site as its argument. Start from an example:

- [JavaScript](../examples/js-theme/README.md)
- [TypeScript](../examples/ts-theme/README.md)
- [Blood](../examples/blood-theme/README.md)

[The contract](content-json.md) describes the file, and the [names an article can't use](content-json.md#reserved-names).

Each page holds its article twice: whole, in `html`, and as [`parts`](content-json.md#parts). Use the parts to replace code blocks, wrap sections or build a search index by section without parsing HTML. The [JavaScript](../examples/js-theme/build.mjs) and TypeScript examples do all three; the Blood one replaces code blocks.

A theme can draw the whole site, with `preset = "none"`, or run after a preset to change some pages or add some. To build such a site, run `hemadoc build` and then your theme on the folder it wrote. [`serve --theme`](preview.md#your-own-theme) does both on each change.

## Recipes

What a theme can read from `content.json` today. The examples are JavaScript, with `site` the parsed file. The headings and sources they return are plain text: escape them before they go into HTML.

### Use the colours of your stylesheet

Rename the [`tok-` classes](content-json.md) of a snippet to yours:

```js
const names = { keyword: 'my-kw', string: 'my-str', comment: 'my-note' }
const recolour = html => html.replace(/<span class="tok-(\w+)">/g,
  (span, kind) => names[kind] ? `<span class="${names[kind]}">` : span)
```

The colours come close to those of another highlighter, not identical: the two do not cut code into the same tokens.

### Show the heading that front matter replaced

When front matter has a `title`, the page's first Markdown heading can give way to it. It is then left out of `html`, and `headings[0].text` still holds it:

```js
const replaced = page => {
  const first = page.headings[0]
  return first?.level === 1 && !page.html.includes(`<h1 id="${first.id}"`) && first.text !== page.title
    ? first.text : ''
}
```

Not every page has one. A first heading of level 2, or one in a list or a quote, stays in `html`, and so does the heading after an `<h1>` with text written in HTML. A heading written in HTML is never in `headings`, and an `<h1>` in HTML stays in `html` as a `<div>`.

### Find the images of a page

```js
import { posix } from 'node:path'

const images = page => [...page.html.matchAll(/<img\b[^>]*? src="([^"]*)"/g)]
  .map(match => match[1])
  .filter(src => !/^https?:/i.test(src))
  .map(src => {
    const path = posix.join(posix.dirname(page.path), decodeURIComponent(src))
    return { src, source: site.assets.find(asset => asset.path === path)?.source }
  })
```

Decode `src` alone, as above: `page.path` is not encoded. Do not encode `asset.path` with `encodeURIComponent` and compare: it leaves `!`, `'`, `(`, `)` and `*` as they are, and hemadoc encodes them. A remote image keeps its address. A `<source>` in a `<picture>` names its images in `srcset`, which this does not read.
