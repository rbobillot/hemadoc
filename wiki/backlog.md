---
kind: state
description: Small notes on work not started, with what is known about each. Planned work is in GitHub issues.
paths: []
checked: 7bd4d5f
---

# Backlog

- Hold the absolute performance budgets. CI only compares a change with its base, so small losses can add up. Its time limit of 25% can come down once ten runs or so on GitHub are as quiet as [the first](performance.md#the-limits-of-the-check).
- Make `content.json` smaller. It is 240 of the 508 MB written for 5,000 pages, and memory follows it: each article is in it as `html` and again as `parts`. Dropping one of the two saves 18 to 25% of the file on the benchmark (estimate), but breaks themes, so it needs a new `SCHEMA` and a decision ([performance.md](performance.md#lighter-builds)).
- Limit the headings of one page, with a line in the report. A page of 4 MB with 1.33 million empty headings takes 1.4 GiB ([issue 102](https://github.com/rbobillot/hemadoc/issues/102)).
- Compress or split the search index of large sites.
- Render Mermaid blocks at build time with `pkg/mermaid`.
- API outline from `blood map` and other tools, as a new `content.json` section.
- A wasm island in a preset.
- Versioned docs.
- Render footnotes. Today their text stays on the page as written.
- Keep both ids of `<a name="x" id="y">`, and the query of `page.md?plain=1#L3`.
- Do not rerun a release run of 0.3.3 or older: it uses its own copy of the workflow and moves the image tag `latest` back. GitHub allows such a rerun until about late January 2027; remove this note then.
- Publish SVG files with a DOCTYPE by writing a cleaned copy. Today such an image is refused. The copy must also replace `&#` references ([decision 7](decisions/0007-svg-doctype.md)).
- Link snippets in a checkout where git converted line endings to CRLF. Today the file differs from its commit, so there is no link.
- Read every named character reference in raw HTML headings (`&mdash;`, `&nbsp;`), for the anchor and for search.
- Write an id once when an author puts `<a name="x">` above a heading with the same name.
- Links inside links: `<a href="x">p [q](y) r</a>` writes one link inside another, as does a raw `<a>` around a heading with the anchor hemadoc adds to it, and an autolink in bold text inside a link drops the bold and the link after it. Rare, and the tags stay balanced.
- A page that `include` takes from a dot folder is missing on GitHub Pages, whose upload action leaves such names out. Images are published under `dot-` instead (`asset_path`). Pages would need the same for their Markdown copy, whose path is the source path in the contract.
- Publish the image of `![[picture.png]]`, found by its name like a page.
- Let `[text](Set-up)` open `Set-up.md`, as GitHub wikis do. The TypeScript and Gollum wikis have a few each, reported as `link-missing`.
- Start the site at `Home.md` when there is no README and no `index.md`, as GitHub wikis do. Today the first page in path order is the start.
- `[[page]]` near an escaped bracket: `escapes_bracket` misses rare spellings (`&#091;`, or only the closing bracket as a reference) and counts `\\[` and code as an escape. In a heading, a `[[page|text]]` inside a link that is refused gives an id that differs from the text shown.
- Keep indented code with two `%%` when it comes right after an Obsidian comment that holds a list: `"%%\n- a\n%%\n\n    %% x %%\n"` loses `x` without a report line. While the comment is there, the parser puts that line in the list. Reading again after each comment of several lines would fix it, but spends the reading limit of pages with many ([decision 14](decisions/0014-obsidian-comments.md)). The same happens to code after a comment that holds half a link title.
