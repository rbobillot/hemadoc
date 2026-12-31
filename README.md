[![BloodPkg](https://bloodpkg.org/badge/rbobillot/hemadoc.svg)](https://bloodpkg.org/pkg/rbobillot/hemadoc/)

<p align="center">
  <img src="docs/assets/banner.svg" alt="hemadoc: docs sites from your READMEs and code" width="100%">
</p>

<p align="center">
  <b>Your READMEs and <code>docs/</code> become a docs site. Nothing to configure, 1,000 pages in 0.6 seconds.</b><br>
  For any language. Written in <a href="https://github.com/anomalyco/blood">Blood</a>. Still young: expect changes between versions.
</p>

<p align="center">
  <a href="https://github.com/rbobillot/hemadoc/actions/workflows/ci.yml"><img src="https://github.com/rbobillot/hemadoc/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-c4162f" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://rbobillot.github.io/hemadoc/"><img src="docs/assets/site.gif" alt="hemadoc's own docs: a page with its sidebar, a search that jumps to the Themes page, then the switch to dark mode" width="840"></a><br>
  <a href="https://rbobillot.github.io/hemadoc/"><b>See it live</b></a>: hemadoc's own docs, built by hemadoc.
</p>

## Get started

**Ask your agent.** Paste this into Claude Code, Codex, Cursor or another one, in your repository:

```text
Add a docs site to this repository with hemadoc. Read this first:
https://raw.githubusercontent.com/rbobillot/hemadoc/main/skills/hemadoc/SKILL.md
```

**Or one command**, here for Linux on x86-64, to see your docs at <http://127.0.0.1:4000/>, reloading while you write:

```sh
curl -fsSL \
  https://github.com/rbobillot/hemadoc/releases/latest/download/hemadoc-linux-amd64.tar.gz |
  tar -xz hemadoc && ./hemadoc preview
```

**Or two steps in CI**, that write the site to `_site`. [Here is the whole workflow for GitHub Pages](docs/deploy.md#github-pages).

<!-- x-release-please-start-version -->

```yaml
- uses: actions/checkout@v7
- uses: rbobillot/hemadoc@v0.18.0
```

<!-- x-release-please-end -->

### Download the program

It is one file of 5 MB that needs only `git`, and the command above leaves it in your folder: move it to one in your `PATH`. For another system, replace `linux-amd64` with `linux-arm64` or `macos-arm64`.

`hemadoc build` writes the site to `_site`. `hemadoc check` only looks for mistakes.

<details>
<summary>Systems, checksum, Docker, from source</summary>

Linux needs glibc 2.34 or newer. macOS needs version 15 or newer, on Apple silicon. The other pages write `hemadoc` for this program.

With its checksum:

```sh
os=linux-amd64   # or linux-arm64, macos-arm64
url=https://github.com/rbobillot/hemadoc/releases/latest/download/hemadoc-$os.tar.gz
curl -fsSLO "$url" && curl -fsSLO "$url.sha256"
shasum -a 256 -c "hemadoc-$os.tar.gz.sha256" && tar -xzf "hemadoc-$os.tar.gz" hemadoc
```

With Docker, from the root of your repository. The site is in `_site`. For `check` or `content`, add the word after the image name; `preview` does not work in Docker.

<!-- x-release-please-start-version -->

```sh
docker run --rm -v "$PWD:/repo" -u "$(id -u):$(id -g)" ghcr.io/rbobillot/hemadoc:0.18.0
```

<!-- x-release-please-end -->

From source ([what you need](CONTRIBUTING.md#set-up)):

```sh
blood build hemadoc.app.main -o dist/hemadoc
dist/hemadoc build --root ../my-project --out site
```

</details>

## What you get

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/snippet.png" alt="A code block whose header links to lines 2 to 25 of pages.yml" width="100%"><br>
<b>Snippets that point at real code</b><br>
Quote three lines of a file, and the block links to those lines on GitHub, at the exact commit. No match, or several? No link, and the report says why. <a href="docs/configuration.md#source-links">It never guesses</a>.
</td>
<td width="50%" valign="top">
<img src="docs/assets/check.svg" alt="hemadoc check reports a missing heading, a missing file, an untracked path, and a page older than its code" width="100%"><br>
<b>Stale docs get caught</b><br>
<a href="docs/check.md"><code>hemadoc check</code></a> finds links to files and headings that are gone, and pages older than the code they link to. On your machine or in CI.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/themes.png" alt="The same page in four looks: two presets, light and dark, in four palettes" width="100%"><br>
<b>Your look</b><br>
Two presets, four palettes, light and dark. Add your logo, CSS and scripts, or <a href="docs/themes.md">write a whole theme</a> in JavaScript, TypeScript or Blood.
</td>
<td width="50%" valign="top">
<img src="docs/assets/agents.svg" alt="llms.txt lists the pages, and graph.json says which page quotes which lines of which file" width="100%"><br>
<b>Ready for agents</b><br>
Each site has <code>llms.txt</code>, the Markdown of each page, and a graph of which page is about which file. <a href="docs/agents.md">A button copies a page</a> for the agent you use.
</td>
</tr>
</table>

<details>
<summary>Everything it does</summary>

- Pages, sidebar and links from plain Markdown, with search, a phone layout and coloured code.
- [Footnotes](docs/configuration.md#footnotes) as GitHub draws them, without a script.
- [Live preview](docs/preview.md) of your repository, of your own theme, or of a site that any other tool built.
- [A source for every snippet](docs/configuration.md#required-sources) of three lines or more, if you ask for it: one that no code backs is then a warning. An example you shortened or adapted can [link to its code](docs/configuration.md#source-links) too.
- [Links by page name](docs/knowledge-base.md#links-by-page-name), `[[Set up]]`, for a wiki or an Obsidian vault you already have.
- [A banner and a footer of your own](docs/configuration.md#banner-after-the-article-and-footer), in Markdown, without writing a theme.
- [Tabs and bar charts](docs/plugins.md) from plain headings and tables, once you turn them on, [Mermaid blocks drawn during the build](docs/plugins.md#diagrams), without a script, and [plugins of your own](docs/plugins.md#your-own-plugin).
- A [search for a long list](docs/plugins.md#awesome-lists), such as an awesome list, by words and by category, with stars and dates to sort by if a file of the repository gives them.
- A [playground](docs/plugins.md#playground): readers edit an example, and an engine of your project checks it in the browser. [Try one](https://rbobillot.github.io/hemadoc/docs/configuration.html): it runs hemadoc itself.
- Hostile Markdown, HTML and paths are kept out of the site.
- [A skill for your agent](docs/agents.md): it sets the site up, and answers questions from your docs with the source of each claim.
- [An MCP server](docs/mcp.md), `hemadoc mcp`: an agent in an app without a shell searches and reads the docs of a repository.
- [One versioned file, `content.json`](docs/content-json.md), holds all a theme needs.
- [GitHub Action, Docker image and Pages recipe](docs/deploy.md).

It arranges what people wrote and generates no prose. Not there yet: API reference, versioned docs.

</details>

## Next to the others

<p align="center">
  <img src="docs/assets/speed.svg" alt="Seconds to build the same 1,000 pages, with search and coloured code. hemadoc: 0.6, Zola with Goyo: 2.0, mdBook: 6.5, Hugo with Book: 9.6, MkDocs Material: 13, Starlight: 18, Docusaurus: 22, VitePress: 29" width="760">
</p>

| | hemadoc | mdBook | Zola | MkDocs | Hugo | Starlight | VitePress | Docusaurus |
|---|---|---|---|---|---|---|---|---|
| Takes a repository as it is | ✅ | – | – | – | – | – | – | – |
| Finds the source lines of a snippet, and links them | ✅ | – | – | – | – | – | – | partly |
| Finds pages older than their code | ✅ | – | – | – | – | – | – | – |
| `llms.txt` and Markdown for agents | ✅ | plugin | – | plugin | partly | plugin | plugin | plugin |
| Dead links inside the docs | ✅ | plugin | ✅ | ✅ | partly | plugin | partly | ✅ |
| Search without a service | ✅ | ✅ | option | ✅ | ✅ | ✅ | option | plugin |
| Memory for 1,000 pages | **76 MiB** | 1198 | 354 | 86 | 503 | 1756 | 2538 | 3082 |
| Site of 1,000 pages | **49 MB** | 98 | 271 | 363 | 119 | 234 | 517 | 71 |
| Weight of one page | **19 kB** | 364 | 1200 | 227 | 36 | 81 | 282 | 361 |
| Installed | **5 MB** | 13 | 96 | 137 | 173 | 389 | 268 | 466 |
| Site in several languages | – | plugin | option | plugin | option | option | option | option |
| Versioned docs | – | – | – | plugin | option | plugin | plugin | ✅ |
| Plugins, or parts to reuse | partly | ✅ | partly | ✅ | partly | ✅ | ✅ | ✅ |

Zola is measured with the Goyo theme, Hugo with Book, MkDocs with Material: another theme gives other numbers. Pick another tool if you need several languages, versioned docs, or plugins that others wrote. Zola is faster at 1,000 pages without search and coloured code. Above 300 pages hemadoc's sidebar lists the current section only: with every page listed, its site is 127 MB, larger than those of Hugo, mdBook and Docusaurus, and a page weighs 35 kB. [Every result, how it was measured, and where hemadoc does worse](docs/performance.md) · [What the table compares](docs/performance.md#what-each-tool-does)

## How it works

<p align="center">
  <img src="docs/assets/how-it-works.svg" alt="Your repository goes into the hemadoc core, which makes content.json. A theme reads it and writes the static site." width="760">
</p>

A [theme](docs/themes.md) reads [`content.json`](docs/content-json.md) and nothing else, so you can replace it with yours.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) has the setup and the layout. `scripts/gate` runs every check.

## License

[MIT](LICENSE)
