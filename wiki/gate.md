---
kind: guide
description: What each step of the gate proves and does not prove, how to run one alone, and where to look when it is red.
paths: [scripts, .github/workflows/ci.yml]
checked: 49c5781
---

# The gate

`scripts/gate` runs every check. CI runs the same script. Setup is in [CONTRIBUTING.md](../CONTRIBUTING.md#set-up).

It has three stages and stops after a red one: `check` alone, then eight steps, then fourteen that use what stage two built. In a stage, as many steps run at once as the machine has cores. `check` runs alone because of a [Blood problem](blood-issues.md) with a cold store.

| Step | Alone | Proves | Does not prove |
|---|---|---|---|
| check | `blood check` | All code compiles | Behaviour. That a package uses only what it declares: see `boundaries` |
| boundaries | `scripts/test-boundaries.mjs` | [What it enforces](#package-boundaries) | A name hidden on purpose |
| files | `scripts/test-files.mjs` | Every workflow, `action.yml` and example is valid YAML, no tracked file holds conflict markers, and an image that builds hemadoc copies every member of the workspace | That a workflow does what it should: only GitHub runs it. A key written twice in one YAML file, of which the last counts here |
| embed | `scripts/embed.mjs --check` | `theme/assets.blood` equals `theme/assets/` | |
| update-blood | `scripts/test-update-blood` | `scripts/update-blood` refuses a bad version, sums that GitHub does not confirm and a patch that does more than move to a release, offline with a stand-in `gh` and toolchain | The workflow, and a real release |
| lint | `blood lint` | Blood's own style rules | |
| test | `blood test`, `blood test -k NAME` | The core, the contract and the output rules, in memory | Anything in `theme/`: it has no unit test. Real git and disk |
| build | `blood build hemadoc.app.main -o dist/hemadoc` | The binary links | |
| engine | `scripts/playground` | The check of a `hemadoc.toml` compiles to WebAssembly | That it answers: see `playground` |
| cli | `scripts/test-cli dist/hemadoc` | Real repositories: pinning, symbolic links, output safety, `--strict`, equal bytes twice | How a page looks |
| site | `scripts/test-site.mjs dist/hemadoc` | In Chromium: links, layout at five widths, search, keyboard, phone menu, no JavaScript, contrast of every palette, a hostile page | Firefox and Safari, unless you [ask for them](#firefox-and-safari). Safari on a phone ([issue 15](https://github.com/rbobillot/hemadoc/issues/15)). |
| playground | `scripts/playground`, then `scripts/test-playground.mjs dist/hemadoc` | In Chromium: the playgrounds of our own docs, built as the docs workflow builds them, give the answers of hemadoc, with the right place and fix | The workflow itself. The frame with other engines: see `site` |
| themes | `scripts/test-themes.mjs dist/hemadoc` | Every contract field is in `docs/content-json.md`, the JavaScript, TypeScript and Blood examples draw a site, an article's `figure` does not look like their code cards (in a browser, with and without `html.keep`), sidebars of large sites | How those pages look. That the TypeScript types are right: Node removes them unread |
| mcp | `scripts/test-mcp.mjs dist/hemadoc` | `mcp` speaks both eras of the protocol, sees an edit, keeps the last good docs, answers from the pages only, bounds what it reads and answers, and writes nothing in the repository | A real app. Claude Code was tried by hand, the others that [docs/mcp.md](../docs/mcp.md) names were not |
| skill | `scripts/test-skill.mjs dist/hemadoc` | Every command, flag, TOML block, action input, version and documentation link in `skills/hemadoc/SKILL.md` exists, and so does a name in backticks | That the skill's advice is right, or that an agent can follow it |
| refresh | `scripts/test-refresh.mjs dist/hemadoc` | `examples/awesome/refresh.mjs`, against a server on this machine: the file it writes, which the binary takes, and that a failed request changes nothing | GitHub's real answers, and the workflow |
| serve | `scripts/test-serve.mjs dist/hemadoc` | The preview answers this machine only, serves only the site, reloads on a change and keeps the last good site | Firefox. On macOS, that other addresses are refused, when the machine has none to try |
| preview | `scripts/test-preview.mjs dist/hemadoc` | A folder that hemadoc did not build is served as GitHub Pages would, nothing leads out of it or is written in it, and `--run` starts on the right changes only | Firefox. A folder near the size limits |
| theme-command | `scripts/test-theme-command.mjs dist/hemadoc` | `preview --theme` runs the command after the preset, reloads on its files, keeps the last good site, stops it with Ctrl+C, serves no link from its output, and answers a request that arrived during a slow build | A theme that runs for long |
| fuzz | `scripts/test-fuzz.mjs dist/hemadoc [SEED]` | 2,000 random pages build, close their tags and hold no script | Theme output, links to source. The seed is fixed, so it is the same 2,000 each time |
| frames | `scripts/test-frames.mjs dist/hemadoc [SEED] [ROUNDS]` | Random raw HTML and Markdown, in an article or a slot, leaves the frame of the page as it was once Chromium has parsed it | Other browsers. The frame is a copy of the skeleton of the presets, not a built page |
| self | `dist/hemadoc build --strict --out dist/site` | This repository's own docs have no warning | The wiki: `hemadoc.toml` excludes it |
| wiki | `dist/hemadoc check --strict --config wiki/hemadoc.toml` | No dead link or heading in the wiki, the skills and `AGENTS.md` | That a sentence is true, or that a page [is up to date](../.agents/skills/wiki-maintain/SKILL.md#check) |

Not covered by any step: the action on GitHub ([issue 13](https://github.com/rbobillot/hemadoc/issues/13)), speed and memory, the Docker image. CI builds the image on both Linux processors and runs it with `scripts/test-image`.

CI runs the gate on Linux x86-64, Linux arm64 and macOS on Apple silicon.

## Speed and memory

Not a gate step: times on a busy machine would make it fail by chance. On a pull request, the `speed` job of CI (also when CI is started by hand on a branch) builds the base and the change on one runner and runs `scripts/bench.mjs BASE CHANGE --check`, which fails on a clear loss. The limits and their evidence are in [performance.md](performance.md#the-limits-of-the-check). It does not catch a slow loss spread over several pull requests, nor hold the absolute budgets.

A cost that is meant goes through with a line `Performance-cost: REASON` in a commit message of the pull request. The job then passes with a warning.

## Package boundaries

`content` uses no other package, `core` and `theme` use what their `package.blood` declares, and only `app` does I/O. **Blood does not enforce this** ([how to see it](blood-issues.md)). `scripts/test-boundaries.mjs` does: it reads each manifest and looks in the code, subfolders included, for undeclared `hemadoc` packages, for seven of Blood's own (`color`, `git`, `http`, `md`, `mermaid`, `syntax`, `toml`) and, outside `app`, for the parts of `std` that do I/O.

It finds mistakes, not a name hidden on purpose. Known limits:

- Missed: a name split over two lines, inside nested quotes in `${}`, or after a raw string with an odd number of quotes.
- False alarm: a parameter called `syntax` in `theme/`. Give it another name.

## Firefox and Safari

`HEMADOC_BROWSER=firefox scripts/test-site.mjs dist/hemadoc` runs the checks in Firefox, without those on paper, on what a screen reader is told and on links to words of a page. `FIREFOX` names another binary. CI does it on Linux x86-64, after the gate. The gate does not, so a change to the look or the scripts of the presets can pass there and fail in CI. Firefox 127, the oldest that the themes are made for, fails 28 checks for three reasons that are no fault of a page: it gives a `naturalWidth` of 0 to an SVG image without a size of its own, which it does show; it names the refusal of a service worker differently; and Escape closes a search with text at once.

With `safari`, on macOS, they run in Safari, after "Allow remote automation" is turned on in its Developer settings (`sudo safaridriver --enable` does it too). Quit Safari first: a session did not start while it was open. Unlock the screen and leave the window in sight: a hidden page gets no mouse click, and the test then refuses to start. It cannot switch scripts off, report console errors or go narrower than 336 px, so those are skipped, and the run says how many checks or groups of checks, and the tabs run one after another. Nor can it ask for less motion, as the drivers of the other two do, so a click first waits until the page stands still. Behind another app Safari drops clicks without a word: a click waits up to 25 s for it to come back in front, then fails and says so.

## Traps when you run one part

- **Rebuild first.** The scripts test the binary you name, not your source. After a change under `theme/assets/`, run `scripts/embed.mjs` and then the build.
- `scripts/test-cli` clears the GitHub variables and the user's git configuration. If you try the binary by hand in CI, `GITHUB_REPOSITORY` changes the result.
- A new check must be seen failing. See [lessons.md](lessons.md).

## It is red

The gate prints the last 60 lines of the failed step and the folder with full logs. Each step says how many seconds it took, and the site test names its slowest parts by the line they begin on. It stops itself after 480 s, twice what it takes on macOS in CI, and then names the parts that were still running. Then:

| Red | Look at |
|---|---|
| embed | You edited `theme/assets/` without `scripts/embed.mjs`, or edited the generated file |
| site, but `blood test` is green | `theme/theme.blood` and `theme/assets/`: no unit test reaches them. Each `FAIL` line names the check, most with the look, page or width. The last line names the work folder; open `www/LOOK/` in it. `scripts/shot.mjs SITE OUT PAGE...` takes screenshots, `scripts/capture.mjs` records one page while you use it |
| site, with `Chromium stopped`, `Firefox stopped` or `no answer in 60 s` | The environment, not the site. Set `CHROMIUM` to the binary, and `CHROMIUM_FLAGS` for extra flags. Chromium did not start inside an agent's command sandbox |
| themes, `does not mention` | A field of `content/content.blood` is missing in `docs/content-json.md` |
| fuzz | The failure prints the Markdown that caused it. Reduce it and make it a test in `core/article_tests.blood` |
| boundaries | The line names the file and the package. Declare it only if [decision 1](decisions/0001-four-packages.md) allows it |
| self, wiki | A dead link: `self` in the README or `docs/`, `wiki` in `wiki/`, `.agents/` or `AGENTS.md`. The code is in [report.md](report.md) |
| only in CI | A cold store, another CPU (`BLOOD_CPU=generic`), another browser binary (`CHROMIUM` in `ci.yml`), or the platform: the job name says which |

Then follow the [self-heal skill](../.agents/skills/self-heal/SKILL.md).
