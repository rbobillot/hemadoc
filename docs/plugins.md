# Plugins

Tabs, charts and diagrams from ordinary Markdown, and a search for a long list of links. They are part of hemadoc: nothing to install, and no script of your own to allow. A project can also bring [an engine for a playground](#playground) or [a plugin of its own](#your-own-plugin).

Turn on the ones you want in `hemadoc.toml`:

```toml
[plugins]
tabs = true
chart = true
mermaid = true
```

hemadoc brings these three, and [a search for a long list](#awesome-lists), which takes a page instead of `true`. Each is off until you ask for it. A page loads the files of a plugin only when it uses it, and a site that uses none has none of them.

Tabs and charts work on a `div` with their name, around plain Markdown. **Leave a blank line after `<div ...>` and before `</div>`**, or Markdown reads what is inside as HTML. Where there is no JavaScript, and on GitHub, the reader sees the Markdown as you wrote it. [Diagrams](#diagrams) need no `div` and no JavaScript.

## Tabs

<div data-tabs>

### From Markdown

Each heading becomes a tab, with all that follows it up to the next one:

````markdown
<div data-tabs>

### Linux

Run the installer:

```sh
./install.sh
```

### Windows

Open `install.exe`.

</div>
````

### For the reader

- Click a tab, or move between them with the arrow keys, Home and End.
- A link, an entry of the outline or a search result that leads into a closed tab opens it.
- The copy button and the source link of a snippet work as elsewhere.
- On paper every section is printed, with its heading.

### When it stays plain

A box keeps its plain sections when it does not start with a heading (an empty anchor may come before it), when it has fewer than two headings of that level, or when one of them has no text, such as an image alone.

</div>

The first heading sets the level: write `###` for the tabs, and `####` inside one is an ordinary heading. Headings inside a list or a quote make no tab. A tab can hold another box of tabs.

A tab shows the text of its heading, without an image that stands beside it. A heading that holds a link stays in view below the tabs too, so that the link can be used.

The headings keep their anchors, so an old link to one still works. The `#` that appears beside a heading is not shown for one that became a tab, unless the heading stays in view because it holds a link. An empty anchor in a heading or right before it, such as `<a name="linux"></a>`, opens the tab of that heading. The outline has a link to it when the heading is `##` or `###`, but the landing page has no outline.

## Chart

A table with a label and a number in each row becomes a bar chart:

<div data-chart>

| Month | Litres pumped |
|---|---|
| May | 20 |
| June | 35 |
| July | 48.5 |
| August | 41 |

</div>

```markdown
<div data-chart>

| Month | Litres pumped |
|---|---|
| May | 20 |
| June | 35 |
| July | 48.5 |
| August | 41 |

</div>
```

The numbers are digits, with a decimal part if you like: `20` or `48.5`. With anything else, such as `1,000`, `10%` or `-3`, the table stays a table. Only the first table in the `div` is drawn, and the others stay below it. The chart shows the text of the cells, without their links and images, and a link to an `id` inside the table leads nowhere once the chart is drawn.

Did you copy the [chart example](../examples/chart/README.md) before? With `chart = true` you can drop your script and `data-chart` under `keep`.

## Diagrams

A `mermaid` block, which GitHub draws too, becomes a picture while the site is built. The page holds an SVG: no script, nothing loaded from elsewhere, nothing to install. It needs hemadoc 0.14.0 or newer.

```mermaid
flowchart LR
  accTitle: From a repository to a site
  A[Markdown and code] --> B(hemadoc build)
  B --> C[Static site]
```

That picture is this block:

````markdown
```mermaid
flowchart LR
  accTitle: From a repository to a site
  A[Markdown and code] --> B(hemadoc build)
  B --> C[Static site]
```
````

- **Drawn:** `flowchart` and `graph`, `sequenceDiagram`, `stateDiagram`, `classDiagram` and `pie`. Of each, a part of what Mermaid knows.
- **Not drawn:** other kinds, such as `erDiagram`, `gantt` or `mindmap`, and what hemadoc can't read. The block stays a code block, and the [report](check.md) says why with `diagram-undrawn`.
- Under each picture, "Diagram source" holds the code with its copy button. It is closed, and left out on paper.
- A screen reader is told one image, named by its `accTitle`, else its `title`, else "Diagram". Give a diagram that matters an `accTitle`: the source under it says the rest.
- The colours are those of the theme, in light and in dark. Colours of your own are kept on the shapes of a flowchart or a state diagram (`style`, `classDef`) and on the blocks of a sequence diagram (`rect`), and such a picture has a light background in both modes. Write them as `#f80`, `rgb(255,136,0)` or a common name such as `orange`. Other ways to write a colour, such as `hsl()` or `rebeccapurple`, are dropped with no word about it, and so are the colours of a `classDiagram` and of `linkStyle`.
- On paper and with forced colours, a picture takes the light colours, on a background of its own.
- On a phone, a picture under 480 pixels wide shrinks to fit. A wider one keeps its size and scrolls sideways in its own box. On paper, all shrink to fit.
- The size of a box is estimated from its text, without the font. **Chinese, Japanese and very wide text, such as a row of capitals, spills out of its box.** Break such a label with `<br>`.
- `click` and links do nothing.
- A picture takes 200,000 bytes at most, and those of one page 2,000,000. A diagram is limited too, such as to 400 nodes.
- A drawn diagram needs no [source link](configuration.md#required-sources), and the report does not ask for one. You can still [name its file](configuration.md#source-links) with `[[example]]`: the report then says why if there is no link.

## Awesome lists

A README that lists thousands of links, such as the [awesome](https://github.com/sindresorhus/awesome) lists, gets a search. Name the page that holds the list:

```toml
[plugins]
awesome = "README.md"
```

The Markdown does not change, and needs no `div`. It needs hemadoc 0.16.0 or newer.

The page stays the list as you wrote it, with a bar above it:

- a field, "Search this list",
- the categories, which are the headings that have entries, each with its number of entries,
- the number of entries, or how many of them are shown.

**An entry** is an item of a list, or a row of a table with a head, with a link to `http` or `https` that no text comes before, whatever follows it: `- [Name](https://example.com) - what it does`, or `| [Name](https://example.com) | what it does |`. Bold, a logo or an anchor before the name is fine. In a row, only the first such link counts, and the row of column names is no entry. A Markdown table always has such a head (`<thead>`). A table written as HTML without one lays out the page, such as a sponsor's, and its rows are no entries. An item that holds a list of entries can be one too. This goes for every table with a head on the page: an ordinary one with links in its first column counts as entries. All else stays as written, such as a table of contents of links to headings.

**A match** has every word you typed, in its text, in the address of its link or in the headings above it. Case and accents don't matter. The title of the page is no category, and neither is another first-level heading over the whole list. Headings written as HTML count too.

While a filter is on, the list shows the matches, the items that hold them and their headings. A table keeps its column names while one of its rows matches, and goes with them when none does. What stands before and after the list stays. A fold with a match opens, unless you have closed it. The bar stands above the list, and above the fold, quote or table that the list is or begins in. A link to something hidden, such as a heading in the outline, clears the filter first. The address of the page keeps the filter, `?q=json&in=database`, so it can be shared, and Back and Forward follow it.

A page with fewer than 2 entries gets no bar. Without JavaScript, on GitHub and with `preset = "none"`, the reader has the plain list. Nothing is asked of a server, and there is no index to download.

Do not put the list in [tabs](#tabs) or in a [chart](#chart): a match in a closed tab stays there, and a chart is no list.

### Stars, dates and licences

A JSON file of the repository can say how alive each link is. Name it in a table:

```toml
[plugins]
awesome = { page = "README.md", facts = "awesome.json" }
```

```json
{
  "https://github.com/a/b": { "stars": 1234, "updated": "2026-11-30", "license": "MIT", "archived": true }
}
```

After the link of each entry that has facts, the page shows `1,234 stars · last commit 2026-11 · MIT · archived`, the same words for every reader. The dates are shown as they are, never as an age, so a build gives the same bytes on any day. hemadoc writes them into the page, so they show without JavaScript, and neither the build nor the reader asks anyone for them. The search of the site, the files for agents and the published Markdown don't change. [The awesome example](../examples/awesome/README.md) writes the file from GitHub, each week in a workflow.

- The key is the address exactly as the list writes it.
- Each field is optional, and other fields are ignored. `stars` is a whole number from 0 to 1,000,000,000, `updated` a day as `YYYY-MM-DD`, `license` 1 to 40 characters of `A` to `Z`, `a` to `z`, `0` to `9`, `.`, `+` and `-` but not `NOASSERTION`, and `archived` is `true` or `false`.
- A value that is none of these is left out, with one [`facts-invalid`](check.md) warning for the page.
- The file is a tracked file of 4,000,000 bytes at most, with 20,000 addresses at most. One that is missing or no JSON object fails the build.

With facts, a third control sorts: **As written**, **Most stars** or **Latest commit**, as far as an entry has that fact. Each list is sorted by itself, under its heading, and so are the rows of each table. A cell with a `rowspan`, or a row that groups the rows below it, loses its place in a sort, and **As written** brings it back. Entries without the fact, and items and rows that are no entry, come last, as written. The address keeps the sort, `?sort=stars` or `?sort=updated`, and clearing the filter leaves it. A search also finds by the facts, such as `mit`, `archived`, `1,234` or `2026-11`. The words around them, "stars" and "last commit", are not searched, so `commit` finds the entries that say it themselves.

### How long it takes

The whole list is in the page, so a longer one takes longer. Medians of 7 loads from the disk on one machine (AMD Ryzen 5 6600H), in headless Chromium 159 and Firefox 162:

| Time | [Awesome Go](https://github.com/avelino/awesome-go), 3,255 entries | A generated list, 5,100 entries in 150 categories |
|---|---|---|
| The bar, added to the time the page takes without it | 36 ms in Chromium, 13 ms in Firefox | 37 ms, 23 ms |
| One filter, with the layout | 16 ms, 28 ms | 22 ms, 38 ms |
| Clearing the filter | 70 ms, 58 ms | 75 ms, 88 ms |

The first filter also reads the words of every entry: a median of 28 to 51 ms here. A filter runs 200 ms after the last key.

Facts make the page larger and slower. With made-up facts for every address on GitHub, on the same machine in Chromium 159, medians of 9 loads, without and with facts:

| | [Awesome Go](https://github.com/avelino/awesome-go), 3,000 entries with facts | The generated list, 5,100 |
|---|---|---|
| The page, compressed | 156 to 215 KB | 47 to 132 KB |
| Until the page is ready (`DOMContentLoaded`) | 154 to 198 ms | 174 to 236 ms |
| One sort, with the layout | 112 ms | 190 ms |

## Playground

A reader changes an example in your docs and sees at once whether it is right. hemadoc gives the editor, the list of problems and the Run button. Your project gives the **engine**, a JavaScript file that knows its language. The engine can be written by hand, or be your own code compiled to JavaScript or WebAssembly. It needs hemadoc 0.15.0 or newer.

The [pond example](../examples/playground/README.md) is complete, and small enough to copy. The [first example of the configuration page](https://rbobillot.github.io/hemadoc/docs/configuration.html) is checked by hemadoc itself, compiled to WebAssembly.

**1. Put an engine in a folder** of the repository and commit it:

```
docs/playground/engine.js    required
```

A first engine can be this small:

```js
export function check(code) {
  const at = code.indexOf('teh')
  return at < 0 ? [] : [{ from: at, to: at + 3, message: 'Typo: "teh"', fix: 'the' }]
}
```

**2. Name the folder** in `hemadoc.toml`:

```toml
[plugins]
playground = "docs/playground"
```

**3. Ask for an editor** in a page, with a `div` around a code block. Leave a blank line inside it, at the start and at the end:

````markdown
<div data-playground>

```sh
pond status
```

</div>
````

The first code block is the starting text. Give the playground a `div` of its own: one that is also `data-tabs` becomes tabs, without an editor. With headings inside the `div`, each heading with a code block is an example that the reader chooses. The first heading sets the level, as for [tabs](#tabs).

**4. Build with `--allow-scripts`**, on `build`, `preview`, `check` or `content`, or `allow-scripts: true` for the [GitHub Action](deploy.md#scripts-of-your-own):

```sh
hemadoc build --allow-scripts
```

The engine is code of your repository and can do anything its readers' browser lets a script of your site do, such as sending what they type elsewhere. Without the option the playground is off as a whole, and the [report](check.md) says so with `script-not-allowed`.

Open the site from a server, such as `hemadoc preview --allow-scripts`: a browser starts no engine for a page opened from the disk.

### The engine

`engine.js` is an ES module. It runs in a worker, never in the page, so it has no `document`. It can import other files of its folder.

```js
// Optional: a line under the editor that says what is checked.
export const about = 'Checks the names of flags. It does not run git.'

// Required. It may be async. An empty list means that all is well.
export function check(code, { language, title }) {
  return [{ from: 7, to: 15, message: 'Unknown flag', fix: 'checkout' }]
}

// Optional: adds a Run button.
export async function run(code, { language, title }) {
  return { output: 'ok' }
}
```

`language` is the label of the code block in lower case, or `text` when it has none, and `title` the heading of the example, or empty.

| Field of a problem | Meaning |
|---|---|
| `message` | Required, text |
| `from`, `to` | The place, as positions in the string `code`, the way `indexOf` counts them |
| `line` | Or a line, counted from 1. A problem can also have no place |
| `fix` | Text that replaces `from` to `to`. It adds a Fix button |
| `severity` | `'error'`, the default, or `'warning'` |

- All that an engine returns is shown as text, never read as HTML.
- A page shows 100 problems of 2,000 characters each at most, and 100,000 characters of output.
- `check` is called 200 ms after the last key, and not while an input method writes a word.
- An answer that takes more than 3 seconds for `check`, or 10 for `run`, is given up. The worker is ended, and the next edit starts a new one. All editors of a page share one worker.
- A module that does not load within 10 seconds, or has no `check`, leaves the code block as it is, with a line that says that the check is not available. So does an editor whose first check, of the block as written, does not work.
- After that, a `check` that throws or returns no list only says that the check failed on this text. The editor keeps the text, and the next edit is checked.

**A check in the browser is not your compiler.** Say in `about` what your engine checks.

### Several languages

When your docs show more than one language, `engine.js` can export `engines` in place of `check`: an engine for each label of a code block, each with its own `check`, `about` and `run`. Write the labels in lower case, and `text` for a block without one. A block of another language stays as it is.

```js
import * as config from './config.js'
import * as shell from './shell.js'

export const engines = { toml: config, sh: shell }
```

### An engine that is compiled

When your own code can become JavaScript or WebAssembly, the playground gives the answers of your real tool. Such a file need not be committed. hemadoc publishes tracked files only, and a file counts as tracked once it is staged. So build it in the workflow and stage it, before the step of hemadoc:

```yaml
- run: make playground                    # writes docs/playground/checker.wasm
- run: git add -f docs/playground/checker.wasm
```

`engine.js` loads it from beside itself:

```js
const file = await fetch(new URL('checker.wasm', import.meta.url))
const { instance } = await WebAssembly.instantiate(await file.arrayBuffer())
```

hemadoc does this for its own docs: [the check in Blood](../playground/check.blood), [its engine](../playground/config.js) and [the workflow](../.github/workflows/docs.yml).

### What is published

`engine.js`, and every other tracked file directly in its folder that ends in `.js`, `.wasm` or `.json`: 16 files at most, `engine.js` among them. Folders inside it, other kinds of file and files that git does not track stay out. Each file is 20,000,000 bytes at most, like an image. The files are published only when a page uses the playground.

The page policy lets a page with a playground start a worker of its own site; no other page can. A worker takes its policy from the headers of its own file, so on a host that sends none, such as GitHub Pages, WebAssembly works. A host that sends a content security policy must allow `'wasm-unsafe-eval'` for it.

### Keep the engine honest

Test the engine against your real tool in the CI of your project, so that the two can't drift apart. Keep the test outside the engine folder, or it is published too. With [Bun](https://bun.sh), in `tests/playground.test.js`, where `pond` stands for your tool:

```js
import { expect, test } from 'bun:test'
import { check } from '../docs/playground/engine.js'

const cases = ['pond status', 'pond fil --litres 4']

test.each(cases)('the playground agrees with pond on %p', code => {
  const real = Bun.spawnSync(['pond', 'check', '-'], { stdin: Buffer.from(code) })
  expect(check(code).length === 0).toBe(real.exitCode === 0)
})
```

```sh
bun test
```

### For the reader

- The top of the editor says "edit me".
- Tab leaves the editor, and the browser's Undo takes back a Fix or a Reset.
- A click on a problem selects its place.
- On paper the text of the moment is printed, with every example.
- Without JavaScript, on GitHub, from the disk, or with `preset = "none"` and no theme that draws it, the reader has the code blocks as you wrote them.

## Your own plugin

A plugin of your own is a folder of the repository with a script, and a style if you want one:

```
docs/plugins/timeline/plugin.js     required
docs/plugins/timeline/plugin.css    optional
```

Name it in `hemadoc.toml`. The key is the name of the plugin, and the value is its folder:

```toml
[plugins]
tabs = true
timeline = "docs/plugins/timeline"
```

A page asks for it with `<div data-timeline>` around ordinary Markdown. **Have your script and your style look inside the article only**, `.article div[data-timeline]` in the presets: a banner or a footer can [keep the name](#limits), and they would act there too. The [timeline example](../examples/plugin/README.md) is complete, and small enough to copy.

**It is code of your repository, so it needs `--allow-scripts`**, as [your own scripts](themes.md#add-your-own-scripts) do: on `build`, `preview`, `check` or `content`, or `allow-scripts: true` for the [GitHub Action](deploy.md#scripts-of-your-own). The script can do anything on the origin of your site. Without the option the plugin is off as a whole: no script, no style, and the markup stays plain. The [report](check.md) says so with `script-not-allowed`.

When it is on, it works like a built-in one: the name stays on a `div` of a page, without a value, and nowhere else. A page loads the files only when it uses the plugin, after the built-in ones and in the order of `hemadoc.toml`, and the site holds them only when some page does. What [a component must live with](themes.md#add-your-own-scripts) holds for it too.

- A name has `a` to `z`, `0` to `9` and `-`, starts with a letter and has 32 characters at most. A name that makes a [reserved](content-json.md#reserved-names) `data-` name, such as `mode`, is refused. `tabs`, `chart`, `mermaid`, `playground` and `awesome` are taken. `mermaid` is new in 0.14.0, `playground` in 0.15.0 and `awesome` in 0.16.0: if you have a plugin of that name, rename its key and its `data-` attribute.
- A project has 16 plugins of its own at most, each with a folder of its own.
- Both files must be tracked, inside the repository, with no symbolic link on the way. A wrong name or folder, or a `plugin.js` that is not tracked, is an error, with the option or without. A tracked file that is missing on disk, or behind a link by now, stops the build only when it is copied, as a script does.
- Nothing is downloaded and nothing runs during the build.

## Limits

- The name goes on a `div` of a page. On any other element of a page, such as `center` or `td`, it is left out while the plugin is on, also when [`html.keep`](configuration.md#classes-and-data-attributes) asks for it, and the [report](check.md) says so. On a `div` it loses its value. A [banner, a footer or a line after the article](configuration.md#banner-after-the-article-and-footer) can't use a plugin: `html.keep` can keep the name there, with its value. No built-in plugin acts on it there, and a plugin of your own should not either.
- In Firefox, a link to words of a page (`#:~:text=`) does not open the closed tab that holds them. A link to a heading does.
- With `preset = "none"`, hemadoc adds no script or style. [`content.json`](content-json.md) says which plugins each page uses, and your theme draws them.
- For something else, make [your own plugin](#your-own-plugin), or [add a script](themes.md#add-your-own-scripts) that every page loads.
