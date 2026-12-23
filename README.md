<p align="center">
  <img src="docs/assets/banner.svg" alt="hemadoc: docs sites from your READMEs and code" width="100%">
</p>

<p align="center">
  <b>Drop-in docs sites from your READMEs and code, with themes and source-linked snippets.</b><br>
  For any language. Written in <a href="https://github.com/anomalyco/blood">Blood</a>.
</p>

<p align="center">
  <a href="https://github.com/rbobillot/hemadoc/actions/workflows/ci.yml"><img src="https://github.com/rbobillot/hemadoc/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-c4162f" alt="MIT license"></a>
</p>

> [!NOTE]
> hemadoc is young: expect changes between versions. The table below says what works.

<p align="center">
  <img src="docs/assets/site.png" alt="A page made by hemadoc: sidebar, article, outline, and a code block that links to lines 2 to 25 of its source file" width="840">
</p>

hemadoc's own docs, built by hemadoc: <https://rbobillot.github.io/hemadoc/>

## Try it

Build it once ([what you need](CONTRIBUTING.md#set-up)), then point it at any git repository:

```sh
blood build hemadoc.app.main -o dist/hemadoc
dist/hemadoc build --root ../my-project --out site
```

There is nothing to [configure](docs/configuration.md). READMEs and `docs/` become pages, folders become the sidebar.

## How it works

```mermaid
flowchart LR
  A[Your repository] --> B[hemadoc core]
  B --> C[content.json]
  C --> D[Theme]
  D --> E[Static site]
```

`content.json` holds pages, navigation, snippets and check results. A [theme](docs/themes.md) reads that and nothing else.

## Snippets that point at real code

Quote three or more lines of a tracked file, and the block links to those lines at the exact commit or tag. No match, or several? There is no link, and the build report says why. hemadoc never guesses.

A snippet you shortened on purpose can be mapped by hand:

```toml
[[example]]
page = "README.md"
contains = "pump.start()"
file = "src/main.rs"
from = "fn main() {"
to = "} // main"
```

The build fails when the mapping no longer holds.

## Features

| | |
|---|---|
| Pages, navigation and links from plain Markdown | Done |
| Source links pinned to a commit or tag | Done |
| Hostile Markdown, HTML and paths kept out | Done |
| First theme: search, light and dark, phone layout, four palettes | Done |
| [GitHub Action, Docker image and Pages recipe](docs/deploy.md) | Done |
| [Two presets, and your own theme in JavaScript, TypeScript or Blood](docs/themes.md) | Done |
| [Check the docs against the code](docs/check.md), on their own or in CI | Done |
| [Preview on your machine](docs/preview.md) that reloads while you edit | Done |
| [A skill](docs/agents.md) that teaches your agent to set up a site | Done |
| [A graph of the docs, `llms.txt` and the Markdown of each page](docs/agents.md#files-an-agent-can-read), for agents | Done |
| [Copy a page for your own agent](docs/agents.md#copy-a-page-for-your-agent) | Done |
| API reference, versioned docs | Planned |

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup and the layout. `scripts/gate` runs every check.

## License

[MIT](LICENSE)
