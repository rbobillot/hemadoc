---
kind: state
description: Small notes on work not started, with what is known about each. Planned work is in GitHub issues.
paths: []
checked: 7bd4d5f
---

# Backlog

- Check the performance budgets in CI.
- Compress or split the search index of large sites.
- Render Mermaid blocks at build time with `pkg/mermaid`.
- API outline from `blood map` and other tools, as a new `content.json` section.
- A wasm island in a preset.
- Versioned docs.
- Render footnotes. Today their text stays on the page as written.
- Keep both ids of `<a name="x" id="y">`, and the query of `page.md?plain=1#L3`.
- Rerunning the release run of an old version moves the image tag `latest` back to that version.
- Publish SVG files with a DOCTYPE by writing a cleaned copy. Today such an image is refused. The copy must also replace `&#` references ([decision 7](decisions/0007-svg-doctype.md)).
- Link snippets in a checkout where git converted line endings to CRLF. Today the file differs from its commit, so there is no link.
- Read every named character reference in raw HTML headings (`&mdash;`, `&nbsp;`), for the anchor and for search.
- Write an id once when an author puts `<a name="x">` above a heading with the same name.
- Links inside links: `<a href="x">p [q](y) r</a>` writes one link inside another, and an autolink in bold text inside a link drops the bold and the link after it. Rare, and the tags stay balanced.
- An image under `.github/` or another dot folder is missing on GitHub Pages. hemadoc copies it to the same path, and `actions/upload-pages-artifact` v5 always leaves out `.github`, and other dot names unless `include-hidden-files` is set (read in its `action.yml`; not tried with a deployment). The skill warns. A fix would publish such files under another name.
