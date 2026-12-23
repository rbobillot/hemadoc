# Backlog

- Check the performance budgets in CI.
- Compress or split the search index of large sites.
- Render Mermaid blocks at build time with `pkg/mermaid`.
- Print warnings as GitHub Actions annotations.
- API outline from `blood map` and other tools, as a new `content.json` section.
- A wasm island in a preset.
- Versioned docs.
- Render footnotes. Today their text stays on the page as written.
- Keep both ids of `<a name="x" id="y">`, and the query of `page.md?plain=1#L3`.
- Publish SVG files with a DOCTYPE by writing a cleaned copy. Graphviz and Inkscape add that line; today such an image is refused, and deleting the line fixes it.
- Link snippets in a checkout with CRLF line endings. Today the file differs from its commit, so there is no link.
- Read every named character reference in raw HTML headings (`&mdash;`, `&nbsp;`), for the anchor and for search.
- Write an id once when an author puts `<a name="x">` above a heading with the same name.
- Links inside links: `<a href="x">p [q](y) r</a>` writes one link inside another, and an autolink in bold text inside a link drops the bold and the link after it. Rare, and the tags stay balanced.
