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

hemadoc turns the READMEs, `docs/` and code of a git repository into a static site. It arranges what people wrote and generates no prose. It builds 1,000 pages in 0.6 seconds, with 75 MiB of memory.

<p align="center">
  <img src="docs/assets/site.png" alt="A page made by hemadoc: sidebar, article, outline, and a code block that links to lines 2 to 25 of its source file" width="840">
</p>

hemadoc's own docs, built by hemadoc: <https://rbobillot.github.io/hemadoc/>

## Get started

There is nothing to [configure](docs/configuration.md). READMEs and `docs/` become pages, folders become the sidebar. Pick one way to run it.

### GitHub Action

These two steps write the site to `_site`. [Deploy](docs/deploy.md#github-pages) has the whole workflow for GitHub Pages.

<!-- x-release-please-start-version -->

```yaml
      - uses: actions/checkout@v7
      - uses: rbobillot/hemadoc@v0.9.1
```

<!-- x-release-please-end -->

### Docker

From the root of your repository. The site is in `_site`. For `check` or `content`, add the word after the image name; `preview` does not work in Docker.

<!-- x-release-please-start-version -->

```sh
docker run --rm -v "$PWD:/repo" -u "$(id -u):$(id -g)" ghcr.io/rbobillot/hemadoc:0.9.1
```

<!-- x-release-please-end -->

### Download the program

For Linux (x86-64 or arm64, with glibc 2.34 or newer) and macOS 15 or newer on Apple silicon. It needs `git`, and it is what [`preview`](docs/preview.md) needs.

```sh
os=linux-amd64   # or linux-arm64, macos-arm64
url=https://github.com/rbobillot/hemadoc/releases/latest/download/hemadoc-$os.tar.gz
curl -fsSLO "$url" && curl -fsSLO "$url.sha256"
shasum -a 256 -c "hemadoc-$os.tar.gz.sha256" && tar -xzf "hemadoc-$os.tar.gz" hemadoc
./hemadoc build --root ../my-project --out site
```

The other pages write `hemadoc` for this program: move it to a folder in your `PATH`.

### From source

Build it once ([what you need](CONTRIBUTING.md#set-up)), then point it at any git repository:

```sh
blood build hemadoc.app.main -o dist/hemadoc
dist/hemadoc build --root ../my-project --out site
```

## Fast and light

<p align="center">
  <img src="docs/assets/speed.svg" alt="Seconds to build the same 1,000 pages, with search and coloured code. hemadoc: 0.6, Zola with Goyo: 2.0, mdBook: 6.5, Hugo with Book: 9.6, MkDocs Material: 13, Starlight: 18, Docusaurus: 22, VitePress: 29" width="760">
</p>

With search and coloured code on, none of seven other tools was faster at 10, 1,000 or 5,000 pages. Zola without them was, at 1,000 pages. hemadoc does not always use the least memory or write the smallest site. [All results, how they were measured, and where hemadoc does worse](docs/performance.md).

## How it works

<p align="center">
  <img src="docs/assets/how-it-works.svg" alt="Your repository goes into the hemadoc core, which writes content.json. A theme reads it and writes the static site." width="760">
</p>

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
| [Your own logo, colours, styles and scripts](docs/themes.md#change-the-look-with-css) on top of a preset | Done |
| [Check the docs against the code](docs/check.md), on their own or in CI | Done |
| [Preview on your machine](docs/preview.md), your repository or any built site, reloading while you edit | Done |
| [Links by page name](docs/knowledge-base.md#links-by-page-name), `[[Set up]]`, for a wiki or an Obsidian vault you already have | Done |
| [A skill](docs/agents.md) that teaches your agent to set up a site | Done |
| [A graph of the docs, `llms.txt` and the Markdown of each page](docs/agents.md#files-an-agent-can-read), for agents | Done |
| [Copy a page for your own agent](docs/agents.md#copy-a-page-for-your-agent) | Done |
| API reference, versioned docs | Planned |

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup and the layout. `scripts/gate` runs every check.

## License

[MIT](LICENSE)
