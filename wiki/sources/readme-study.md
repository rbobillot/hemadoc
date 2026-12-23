---
kind: source
description: How eight well-known tools lay out their README, and the rules taken from them for ours.
paths: [README.md]
checked: 2026-12-23
sources:
  - https://raw.githubusercontent.com/squidfunk/mkdocs-material/master/README.md
  - https://raw.githubusercontent.com/facebook/docusaurus/main/README.md
  - https://raw.githubusercontent.com/rust-lang/mdBook/master/README.md
  - https://raw.githubusercontent.com/vuejs/vitepress/main/README.md
  - https://raw.githubusercontent.com/starship/starship/master/README.md
  - https://raw.githubusercontent.com/charmbracelet/vhs/main/README.md
  - https://raw.githubusercontent.com/peaceiris/actions-gh-pages/main/README.md
  - https://raw.githubusercontent.com/BurntSushi/ripgrep/master/README.md
---

# README study

Purpose: record what well-known READMEs of docs generators, CLIs and one-step tools do, to decide how hemadoc's README is laid out.

Lengths are `wc -l` of the raw file. "First screen" is judged from the source (roughly the first 40 rendered lines), not from a rendered page.

| README | Section order | First screen | Lines | Works | Does not |
|---|---|---|---|---|---|
| mkdocs-material | logo, pitch, badges, summary, screenshot, end-of-life notice, quick start, used by, thanks, licence | logo, one-line pitch, badges, screenshot | 125 | Pitch, proof by screenshot, then a three-step start | Full licence text pads the end |
| Docusaurus | title and art, badges, introduction, installation, contributing, contact, backers, sponsors, licence, thanks | title, image, a dozen badges and buttons | 121 | One command to create a site | Badge wall delays saying what it is; no screenshot of a site |
| mdBook | title, badges, pitch, guide link, licence | everything | 20 | The user guide is its own demo | No example and no picture in the README |
| VitePress | title, badges, pitch, docs link, changelog, contribution, licence, sponsors | title, badges, one sentence, docs link | 60 | Very short, one clear exit to the docs | Nothing to try or see without leaving |
| Starship | logo, badges, links, translations, demo, pitch, short bullets, install, contributing, credits, sponsors, licence | logo, badges, nav links, language flags | 402 | Animated demo beside six short benefits | Flags and badges push the pitch below the fold |
| VHS | title, banner, badges, pitch, demo, tutorial, install, command reference, CI, contributing, licence | banner, one-line pitch, demo made by the tool | 892 | Input file shown next to the output it produces | Long reference in the README buries CI use |
| actions-gh-pages | title, image, badges, pointer to alternative, usage snippet, token and platform tables, contents, getting started, options, FAQ, examples | title, image, badges, note, workflow step | 1266 | The copy-paste workflow step comes very early | Far too long; contents appears after two tables |
| ripgrep | pitch, badges, doc links, screenshot, benchmarks, why use, why not, comparison, installation, building, tests | pitch paragraph, badges, link list | 541 | States when not to use it | Installation sits below long benchmarks |

## What we take

Structure only, as rules for our README:

1. Banner, then a one-sentence pitch in plain text, before any badge.
2. At most three badges (CI, licence, and a release badge only once releases exist).
3. A screenshot on the first screen, produced by running hemadoc on a repository, with a caption saying how to reproduce it.
4. The quick start is one copy-paste block that has been run as written. The CI step follows right after.
5. Show input next to output: a few Markdown or code lines and the page they become.
6. Keep reference material (config keys, `content.json` contract, theme API) in docs and link to it.
7. State limits openly, in a short "not yet" list or in the status column.
8. Build our own docs with hemadoc and link them as the demo, once a site exists to link.
9. Aim for under 150 lines.

## What we avoid

- Badge walls, social and language-flag rows, sponsor grids.
- Full licence text inline; one line and a link is enough.
- Long option tables, FAQs or per-language recipes in the README.
- Release tags, package names, image names or demo URLs that do not exist.
- Benchmarks or comparisons that have not been measured.

## Proposed section order

1. SVG banner (original art, readable in light and dark), one-line pitch, badges.
2. Screenshot of real output. Omit until a build can produce one.
3. Quick start: build from source and run on a sample folder. Only commands that pass today, with prerequisites named.
4. Use it in CI: the workflow step, added only once the action or image exists.
5. How it works: pipeline diagram, `repo -> core -> content.json -> theme -> static site`, with unbuilt stages marked.
6. Features: table with a status column, each row `done` or `planned`.
7. Source-linked snippets: short input and output example with the no-guessing rule (marked planned until built).
8. Theming: presets and custom themes, each marked done or planned.
9. Deployment: GitHub Pages first; other static hosts.
10. Contributing: the gate command and a link to `AGENTS.md`.
11. Licence: one line.

A section whose subject is not built is either absent or clearly marked planned. It never shows a command that fails.
