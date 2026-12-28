---
kind: state
description: Small notes on work not started, with what is known about each. Planned work is in GitHub issues.
paths: []
checked: 7bd4d5f
---

# Backlog

- Hold the absolute performance budgets. CI only compares a change with its base, so small losses can add up. Its time limit of 25% can come down once ten runs or so on GitHub are as quiet as [the first](performance.md#the-limits-of-the-check).
- Write fewer bytes: the [proposals below](#fewer-bytes). One is built: a preset writes no `content.json` unless asked.
- Bound what the [other shapes below](#one-page-that-costs-much) can cost on one page.
- Compress or split the search index of large sites.
- Draw the Mermaid kinds that `pkg/mermaid` does not have yet (ER, gantt, mindmap), when it does.
- Bound the pictures of a whole site: 5,000 pages full of diagrams could ask for gigabytes ([decision 28](decisions/0028-diagrams.md)).
- API outline from `blood map` and other tools, as a new `content.json` section.
- A wasm island in a preset.
- Versioned docs.
- Keep both ids of `<a name="x" id="y">`, and the query of `page.md?plain=1#L3`.
- Do not rerun a release run of 0.3.3 or older: it uses its own copy of the workflow and moves the image tag `latest` back. GitHub allows such a rerun until about late January 2027; remove this note then.
- Publish SVG files with a DOCTYPE by writing a cleaned copy. Today such an image is refused. The copy must also replace `&#` references ([decision 7](decisions/0007-svg-doctype.md)).
- Link snippets in a checkout where git converted line endings to CRLF. Today the file differs from its commit, so there is no link.
- Read the few character references that browsers accept without a `;` (`&copy 2024`, `&notit;`) in raw HTML. The page, search and the anchor have `&copy` as written.
- A Markdown heading with only an image has the anchor `section`, so a later `## Section` becomes `section-1`. GitHub gives the first one an empty id.
- A footnote that stays as written, because only a note that can't be drawn mentions it, still loses the card of its indented code: `read_blocks` counts that mention before it is known ([decision 34](decisions/0034-footnotes.md)). Rare, and no word is lost.
- Write an id once when an author puts `<a name="x">` above a heading with the same name.
- Links inside links: `<a href="x">p [q](y) r</a>` writes one link inside another, as does a raw `<a>` around a heading with the anchor hemadoc adds to it, and an autolink in bold text inside a link drops the bold and the link after it. Rare, and the tags stay balanced.
- A page that `include` takes from a dot folder is missing on GitHub Pages, whose upload action leaves such names out. Images are published under `dot-` instead (`asset_path`). Pages would need the same for their Markdown copy, whose path is the source path in the contract.
- Publish the image of `![[picture.png]]`, found by its name like a page.
- Let `[text](Set-up)` open `Set-up.md`, as GitHub wikis do. The TypeScript and Gollum wikis have a few each, reported as `link-missing`.
- Start the site at `Home.md` when there is no README and no `index.md`, as GitHub wikis do. Today the first page in path order is the start.
- `[[page]]` near an escaped bracket: `escapes_bracket` misses rare spellings (`&#091;`, or only the closing bracket as a reference) and counts `\\[` and code as an escape. In a heading, a `[[page|text]]` inside a link that is refused gives an id that differs from the text shown.
- Keep indented code with two `%%` when it comes right after an Obsidian comment that holds a list: `"%%\n- a\n%%\n\n    %% x %%\n"` loses `x` without a report line. While the comment is there, the parser puts that line in the list. Reading again after each comment of several lines would fix it, but spends the reading limit of pages with many ([decision 14](decisions/0014-obsidian-comments.md)). The same happens to code after a comment that holds half a link title.
- Rare shapes of an awesome list ([decision 32](decisions/0032-facts-of-a-list.md)): `core/facts.blood` and `plugin-awesome.js` choose another link when a table in a cell or an item has rows before its head. The rows of a table with a head that stands in the head or foot of another count as entries, but get no facts. And in a fold that holds both an entry and a list of plain words, the words are found but stay hidden.

## Fewer bytes

With `preset = "none"` or `publish = true` a build writes `content.json`, and with a preset it is then half of the output. Sizes in MB, gzip in brackets, measured 2026-12-26 by rewriting the files of a built site from the [benchmark](performance.md#the-benchmark). One is built since: a preset publishes no `content.json` unless asked ([decision 22](decisions/0022-content-on-request.md)).

| `content.json` | 1,000 pages | and 5,000 source files | Cost |
|---|---|---|---|
| Today | 48.0 (5.40) | 83.8 (10.97) | |
| Schema 2, without `page.html`: the parts joined are the same text | 36.2 (5.02) | 68.9 (7.20) | Every theme that reads `html` breaks |
| Schema 2, or without `html` in the parts | 35.8 (4.89) | 68.4 (9.75) | Undoes [decision 18](decisions/0018-page-parts.md) |
| Without `text` on parts of kind `html` | 40.2 | 75.9 | Breaks a documented field |
| Without the empty fields of parts | 46.3 | 81.6 | A theme that reads them without a default breaks |

Schema 2 is one of the first two, never both. It needs a decision.

| Whole site | 1,000 pages | and 5,000 source files | Cost |
|---|---|---|---|
| With `content.json` | 95.6 (20.6) | 166.7 (28.0) | |
| No spans for `tok-variable` and `tok-punctuation`, which no preset colours | 92.8 (20.5) | 138.9 (24.5) | Two documented classes go; a theme or `css` that colours them sees it |
| Without it, as today | 47.6 (15.3) | 82.8 (17.0) | Built |
| Both | 46.2 (15.2) | 69.4 (16.7) | |

One span for equal classes with only space between makes the highlighted code of snippets 2.48 to 1.80 and 25.7 to 23.6. It changes the look where a class has an underline or a background.

## One page that costs much

A page of 4 MB of ordinary text takes 74 MiB and makes a 35 MB site. These take more, each measured once like [the headings](performance.md#one-page-of-4-mb), which have a limit now. None has one of its own.

| The page repeats | Peak memory | Time | Site | What it would take |
|---|---|---|---|---|
| Highlighted blocks of 1,600 bytes, `a=1;` in JavaScript | 460 MiB | 1.1 s | 306 MB | A span is 35 times its character. A limit on the highlighted code of a page, beside `MAX_HIGHLIGHT` for one block, or [fewer spans](#fewer-bytes) |
| A paragraph in 90 nested quotes | 422 MiB | 1.5 s | 296 MB | A limit on depth, as `MAX_RAW_DEPTH` is for raw HTML |
| Empty list items | 361 MiB | 1.0 s | 58 MB | Not looked into: the memory is not in the site |
| List items of one letter | 321 MiB | 1.0 s | 40 MB | The same |
| `<details></details>` | 279 MiB | 0.5 s | 65 MB | The same kind of limit as for headings: a fold makes parts |
| Tables of one cell | 256 MiB | 1.1 s | 180 MB | The frame around each table |
| Tasks, `- [ ] a` | 220 MiB | 0.8 s | 126 MB | |
| Links to a tracked file | 210 MiB | 0.9 s | 116 MB | |
| Links or images that lead nowhere, each to another place | 190 MiB | 1.4 s | 41 to 63 MB | The report has 21 to 23 MB, a line for each. A limit on the lines for one page |

Everything else that was tried stays below 185 MiB and 112 MB: images, alerts, links to a page or a heading, inline code, table rows and cells, quote marks, names in double brackets that open nothing, raw headings and elements. Footnotes, labels that match nothing and emphasis take about what ordinary text does.
