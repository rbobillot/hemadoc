# Goals

One step in a GitHub workflow turns a repository's READMEs, docs and code into a good-looking static site. People never need to know the tool is written in Blood.

- Works with no configuration. A small file customises it.
- `content.json` is a versioned, documented contract, and the only thing a theme depends on.
- It arranges what people wrote. It does not generate prose.
- Plain static output. GitHub Pages first, then any static host.

| Milestone | Done means |
|---|---|
| M0 Foundations | Gate, CI, README, wiki, skills |
| M1 Core | Markdown tree to `content.json` to HTML, hostile input tested |
| M2 First preset | Landing page, sidebar, search, pager, copy, wrap, highlighting, phone, light and dark, accessible |
| M3 Source links | The rules in [decision 3](decisions/0003-source-links.md) |
| M4 Delivery | Docker image, GitHub Action and Pages recipe, tested locally, published by a maintainer |
| M5 Extensibility | A second preset and one JavaScript theme example |

Later: API outline, a wasm island, versioned docs.
