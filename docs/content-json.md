# content.json

Everything a theme needs, in one versioned file. `hemadoc content` prints it. A build writes it at the root of the site with `preset = "none"`, and with another preset only when [`publish`](configuration.md#contentjson) asks for it.

`schema` is `1`. It changes when a field changes meaning or goes away, so check it first. New fields can appear at any time: ignore the ones you do not know.

Only `html` fields hold HTML, already sanitised. Escape every other text.

| Site | |
|---|---|
| `schema` | Version of this format |
| `generator` | Name and version of the tool |
| `title`, `description` | Of the site |
| `repository` | `url` on GitHub and `revision` that links are pinned to. Both empty when unknown |
| `home` | `page`: id of the page to show on the landing page. `start`: a link with `label` and `href`, or null. `cards`: each with `title`, `text` and `href` |
| `navigation` | Sidebar groups: `title` and `items`, in reading order. See below |
| `pages` | See below |
| `assets` | Images and the custom stylesheet, copied to the site: `source` in the repository, `path` in the site. They differ when a name starts with a dot: `.github/logo.png` becomes `dot-github/logo.png` |
| `checks` | The build report: `severity` (`info` or `warning`), `code`, `page`, `message` |
| `theme` | `preset` and `options` from the configuration, as `key` and `value`. The options `logo` and `css` are paths in the site |
| `scripts` | [Scripts of the repository](themes.md#add-your-own-scripts) for every page to load, in this order, each a `path` among the `assets`. A theme loads them as classic scripts, with `defer`. Empty unless the build ran with `--allow-scripts` |
| `slots` | What the project wrote for [named places](#slots). The field is absent when there is nothing |
| `plugins` | The [plugins of the project](plugins.md#your-own-plugin) that pages use, in the order of the configuration, as `name`, `script` and `style`. The last two are paths among the `assets`, and `style` is empty when there is none. A theme loads them on the pages that have the name in their own `plugins`. The field is absent when there are none, as in a build without `--allow-scripts`. The built-in plugins are not listed here |
| `playground` | The `engine.js` of the [playground](plugins.md#playground), as a path among the `assets`. A theme runs it in a worker, never as a script of the page, on the pages that have `playground` in their `plugins`. The field is absent when no page uses it, as in a build without `--allow-scripts` |

Links in `home` start from the site root.

| Item | |
|---|---|
| `page` | The `id` of the page |
| `title` | What the menu calls it: its `label`, or the title of the page |
| `icon` | Path in the site of an image to draw beside it, among the `assets`, or empty |
| `group` | Name of a subgroup, or empty. Items in a row with the same name form it |

A page matched by `unlisted` is in `pages` and in no section.

| Page | |
|---|---|
| `id` | Stable name: the path without `.html` |
| `path` | Where to write the page. Links inside `html` rely on it |
| `title`, `description` | Plain text |
| `source`, `source_url` | The Markdown file, and its pinned link or an empty text |
| `html` | The article without its title |
| `headings` | `level`, `id` and `text`, in order. The first 10,000: later ones are in `html`, without an id |
| `snippets` | See below |
| `text` | The article as plain text without code, for search |
| `parts` | The same article, cut into pieces. See [parts](#parts) |
| `plugins` | Names of the [plugins](plugins.md) that the page uses, such as `tabs`, the built-in ones first. For `tabs` or `chart`, `html` holds a `div` with the attribute `data-tabs` or `data-chart`; `mermaid` marks a page where a snippet has an `svg`; `awesome` marks the page that `plugins.awesome` names, whose `html` is the plain list, with a `span` of class `hd-facts` after the link of each entry that has [facts](plugins.md#stars-dates-and-licences), one element of plain text with `data-stars` and `data-updated`; for `playground`, `html` holds a `div` with `data-playground`, and the `playground` of the document names the engine. For a built-in one, load a script or styles of your own; for one of the project, the files that the `plugins` of the document name. Or ignore the field, and the reader has the plain Markdown. The field is absent when there are none |

A code block appears in `html` as `<hd-snippet data-id="s1"><pre><code>...</code></pre></hd-snippet>`. Replace it with your own markup, or leave it: it shows the code. After 10,000 on one page, a block is only `<pre><code>...</code></pre>` and no snippet.

| Snippet | |
|---|---|
| `id` | Matches `data-id` |
| `language` | First word after the fence, or empty |
| `code` | The exact text, for a copy button |
| `html` | The same text, highlighted with `tok-` classes |
| `source` | Null, or `kind`, `path`, `start`, `end`, `url` and `adapted`. `kind` is `exact` for the same lines and `example` for a mapping: the fuller version, or with `adapted` the code that the snippet was changed from |
| `reason` | Why there is no source, or empty |
| `svg` | The [picture](#pictures) of a `mermaid` block, when [`plugins.mermaid`](plugins.md#diagrams) is on and it could be drawn: an `<svg>` element that can go in a page as it is, with `role="img"` and a label. The field is absent otherwise, and then a theme shows the code |

A snippet's `html` is escaped text, with some runs in `<span class="tok-X">...</span>`, written exactly so. A span holds no other span, and may hold line breaks. Text outside a span has no class, and a snippet may have no span at all. So a theme can [rename the classes](themes.md#use-the-colours-of-your-stylesheet) with a plain replacement.

| Class | What it mostly marks |
|---|---|
| `tok-keyword` | A word of the language, such as `fn` or `if` |
| `tok-string` | A string or a character |
| `tok-comment` | A comment |
| `tok-number` | A number |
| `tok-type` | A type name, often guessed from a capital letter |
| `tok-function` | A name followed by `(` |
| `tok-property` | A name after a dot, or a key in a configuration file |
| `tok-variable` | Another name |
| `tok-constant` | A fixed value such as `true` |
| `tok-operator` | An operator, such as `=` |
| `tok-punctuation` | Brackets and separators |
| `tok-addition` | An added line of a diff |
| `tok-deletion` | A removed line of a diff |
| `tok-info` | A header line of a diff |

The highlighter is small and reads one token at a time, so it can be wrong about what a name is.

A local image in `html` has as `src` the relative address from the page to the `path` of an asset. Each part of it is percent-encoded: everything but ASCII letters, digits, `-`, `_`, `.` and `~`.

### Pictures

An `svg` holds only `svg`, `rect`, `path`, `circle` and `text` elements, without ids, links, scripts or `style` attributes. It is drawn with one colour for each role, so that a stylesheet can replace them by attribute, as `[fill="#1f2329"] { fill: currentColor }`:

| Colour | Role |
|---|---|
| `#1f2329` | Text |
| `#59636f` | Muted text |
| `#fefeff`, `#d0d7df` | Background and border inside a picture |
| `#f6f8fb`, `#0969db` | A box and its border |
| `#57606b` | Lines and arrow heads |
| `#f6f8fc`, `#afb8c2` | A group and its border |
| `#fffffd` | Behind the label of a line |

A picture with the class `hd-plate` has colours of its author's own: leave its colours as they are, and give it a light background. A pie keeps the colours of its slices.

## Footnotes

A footnote is plain HTML at the end of `html`, and in its last part, which has the kind `html`. `text` holds the words of the notes, without the `[^1]` marks. A mention is

```html
<sup class="hd-noteref"><a href="#hd:fn-1" id="hd:fnref-1" role="doc-noteref" aria-label="Footnote 1">1</a></sup>
```

and the notes are one section, in the order of their numbers:

```html
<section class="hd-footnotes" role="doc-endnotes" aria-label="Footnotes"><ol>
<li id="hd:fn-1"><p>Measured at 20 °C. <a class="hd-backref" href="#hd:fnref-1" role="doc-backlink" aria-label="Back to reference 1">↩︎</a></p></li>
</ol></section>
```

A second mention of note 1 has the id `hd:fnref-1-2`, and its note a second link back to it, which shows `↩︎<sup>2</sup>`. When a note ends with a list, the links back follow the list, outside any paragraph. An author cannot write an id that starts with `hd:`. With no style, the numbers and the list are already readable.

## Slots

`slots` holds what [`[slots]`](configuration.md#banner-after-the-article-and-footer) fills, in the order `banner`, `after`, `footer`: each with its `name` and its `html`. A place with nothing to show is not in the list. Ignore a name you do not know.

A slot is the same on every page but for its addresses, so `html` is a list of strings, not one string. Join them with the path from the page to the root of the site: nothing for `index.html`, `../` for `docs/a.html`, `../../` for `docs/a/b.html`. The result is sanitised HTML.

```js
const slotHtml = (slot, page) => slot.html.join('../'.repeat(page.path.split('/').length - 1))
```

The presets draw each one in an element with the classes `hd-slot` and `hd-slot-NAME`.

## Parts

`parts` is the article as a list, in reading order, so that a theme can wrap sections or index them without taking `html` apart. The `html` of all parts, joined, is the `html` of the page, byte for byte.

| Part | |
|---|---|
| `kind` | `title`, `html`, `heading`, `snippet`, `fold` or `fold-end`. Draw a kind you do not know by its `html` |
| `html` | The piece of the article, already sanitised |
| `inner` | For a `heading`: what it holds, without its tag and without the anchor link, balanced on its own. Already sanitised. Else empty |
| `id` | For a `title` or a `heading`, its id in `headings`. For a `snippet`, its id in `snippets`. For a `fold`, the id of its `<details>`, if it has one. Else empty |
| `level` | For a `title` or a `heading`, from 1 to 6. Else 0 |
| `nested` | For a `title` or a `heading`: whether another element is open around it, such as a quote, a list, `<details>` or an element the author did not close. Else false |
| `text` | Plain text, without code blocks. For a `fold`, that of its summary. It is not HTML: escape it |

The `title` part is the place of the heading that gave the page its name: its `html` holds the empty element that links to the title lead to (nothing, if the page already had that id), and its `text` is the heading as written, also when front matter gave the page another `title`. A heading written as HTML, such as `<h2>`, is in an `html` part, as it is absent from `headings`. So is a heading or a code block after the first 10,000 of its kind.

A `<details>` comes as two parts around what it holds, so that a theme can draw its own. A `fold` holds the start tag and, when a `<summary>` is the first thing inside, the whole summary. A `fold-end` holds `</details>`. Each `fold` has one `fold-end`, also when the author never closed the element, and folds nest. Between the two are ordinary parts. For

```html
<details>
<summary>More on <b>seeds</b></summary>

Water them.

</details>
```

the parts are these, with only `kind`, `html` and `text` shown:

```json
[
  { "kind": "fold", "html": "<details>\n<summary>More on <b>seeds</b></summary>", "text": "More on seeds" },
  { "kind": "html", "html": "\n<p>Water them.</p>", "text": "Water them." },
  { "kind": "fold-end", "html": "</details>", "text": "" },
  { "kind": "html", "html": "\n", "text": "" }
]
```

Two cases differ:

- A summary that holds a Markdown heading (`### Title`), a code block or a `<details>` stays in the parts after the `fold`. The `fold` is then the start tag alone, with an empty `text`, as for a `<details>` without a summary. A heading written as `<h3>` in the summary is no such case.
- A `<details>` is not cut, and stays in the `html` of the part around it, unless every element open around it in `html` is a `<blockquote>`, `<ul>`, `<ol>`, `<li>`, `<div>`, `<dl>`, `<dd>`, `<figure>` or `<details>`. So one in a table, a paragraph or a link is not cut, nor is one after a `<p>` that the author never closed.

To wrap sections, start one at each `heading` whose `nested` is false, and end it before the next such heading or at the end of the article. The HTML then stays balanced.

A `content.json` written before `parts` has none. If your theme needs them, stop when `html` is not empty and `parts` is, rather than draw empty pages.

## Reserved names

With [`html.keep`](configuration.md#classes-and-data-attributes), the elements an author writes in `html` can carry classes and `data-` attributes. The name of a [plugin](plugins.md) that is on, such as `data-tabs`, comes on a `div` only, and without a value. The elements never carry the names below, so a theme can rely on them to find its own elements:

- classes that start with `hd-`, `tok-` or `alert-`, in any letter case, and `alert`;
- `data-` names that start with `data-hd-`;
- these classes of the built-in themes, in any letter case: `action`, `actions`, `agent`, `article`, `bar`, `brand`, `code`, `crumbs`, `features`, `find`, `foot`, `for-agent`, `handover`, `hero`, `icon`, `layout`, `main-nav`, `menu`, `needs-js`, `outline`, `outline-inline`, `overview`, `pager`, `search`, `sidebar`, `skip`, `source`, `sprite`, `to-dark`, `to-light`, `tools` and `wrap`;
- the `data-` names of the built-in themes: `data-active`, `data-copied`, `data-do`, `data-js`, `data-md`, `data-mode`, `data-palette`, `data-root` and `data-wrap`.

A class that the built-in themes style only inside their own frame, such as `more`, is yours. A later version of hemadoc may reserve more names. The [report](check.md) names them for each page.

In a theme of your own, name classes `hd-...` and data attributes `data-hd-...`, or look for your controls outside the article only. Any other name can come from an article.

The same holds for looks. An article may use plain elements such as `figure` and `figcaption`, so style what must not be imitated, such as a code card with its source link, by an `hd-` class alone. Pick one that hemadoc does not write itself, unlike `hd-h1`, `hd-anchor` and `hd-table`. The themes in `examples/` use `hd-code`.
