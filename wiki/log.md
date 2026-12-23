# Log

## [2026-12-23] study | READMEs of well-regarded projects

Findings in `sources/readme-study.md`.

## [2026-12-23] build | Foundations

Gate, CI, wiki, skills, agent roles, banner.

## [2026-12-23] build | Core

Contract, Markdown, links, snippets, navigation, command line.

## [2026-12-23] build | Themes, delivery, extensibility

Grove and paper presets, Docker image, action, Pages recipe, JavaScript theme, contract docs. Tried on this repository, a link list and a 60-page documentation tree.

## [2026-12-23] review | Hostile input, correct results, looks

Several rounds by reviewers who did not write the code. Fixed: script in SVG files, log injection, a crash on a title inside raw HTML, dead anchors, slow input. Added a random-input test to the gate.

## [2026-12-23] build | Anchor checks and large sites

Links to missing headings are reported. Sites over 300 pages have a short sidebar.

## [2026-12-23] build | A logo and custom CSS

`logo` and `css` under `[theme]` name files of the repository. The core checks and copies them, so every theme can use them.

## [2026-12-23] build | Full GitHub links to own documents open the page

Only for refs that mean the current version. A tag, a line or a file that is not a page stays on GitHub.

## [2026-12-23] build | `hemadoc check`

The report without a site, as text, JSON or annotations, with three more hints. In the Blood repository none of the 13 missing paths was a wrong document, so that check is only a hint. The gate checks this wiki with `wiki/hemadoc.toml`.
