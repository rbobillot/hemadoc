---
kind: state
description: What happened, in order, one short entry each.
paths: []
checked: 7bd4d5f
---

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

## [2026-12-23] wiki | Guides, front matter, four decisions

Pages for tasks, the build, the report, security, the gate and the words. Every page says what it covers and the commit it was checked at. Decisions 6 to 9 record choices already made.

## [2026-12-23] build | Full GitHub links to own documents open the page

Only for refs that mean the current version. A tag, a line or a file that is not a page stays on GitHub.

## [2026-12-23] build | `hemadoc check`

The report without a site, as text, JSON or annotations, with three more hints. In the Blood repository none of the 13 missing paths was a wrong document, so that check is only a hint. The gate checks this wiki with `wiki/hemadoc.toml`.

## [2026-12-23] wiki | Corrections after two readers tried it

False claims removed on SVG files, on what some tests prove and on which files a link needs. Added: who decides, what a link shows for a tag, the refusals of `--out`, more words.

## [2026-12-23] build | Preview

`hemadoc serve` for the built-in presets. Review found no way to the disk or for another website to read it. It found commits that were not noticed and a tab stuck on "Not found"; both are fixed.

## [2026-12-23] build | A published image

The release workflow publishes `ghcr.io/rbobillot/hemadoc` for x86-64 and arm64, and the action uses it instead of compiling hemadoc on each run. A push to `main` publishes the tag `main` by the same path.

## [2026-12-23] build | A skill for users' agents

`skills/hemadoc/SKILL.md` teaches an agent to set up a site and CI. The gate builds its TOML blocks and checks every name in it against the binary and the sources.

## [2026-12-23] build | A graph of the docs for agents

`graph.json`, `llms.txt` and the Markdown of each page. The wiki configuration now takes the docs too, so its graph covers both.

## [2026-12-23] build | Theme commands in the preview

`hemadoc serve --theme` runs a theme of the user's own after the preset, on a throwaway copy of the site, with `--watch` for files git does not track. Examples in TypeScript and Blood are tested by the gate.

## [2026-12-23] build | Copy a page for an agent

The first step of [issue 23](https://github.com/rbobillot/hemadoc/issues/23): a button that copies the published Markdown of a page between marker lines, and a link to `llms.txt` on every page. No model and nothing sent.

## [2026-12-23] build | Pages older than their code

`hemadoc check` says which linked or mapped code changed after a page (#18). The first version also counted snippets linked by their exact lines: in the trial, the three hints this caused were all on pages whose quotes were still true, so they no longer count.

## [2026-12-23] fix | Output names that differ only in case

One name on every platform, so a build no longer stops on macOS after the old site is deleted.

## [2026-12-23] fix | Escape closes the search in Safari

The first run of the site test in Safari showed that a search field there keeps Escape, so the search box stayed open (#15). The test can now run in Safari.

## [2026-12-23] docs | A way in

The README starts with the Action and Docker before a source build, the sidebar has a reading order, and an image replaces a Mermaid block the site showed as code.

## [2026-12-23] build | Binaries on releases

A release attaches one archive and its SHA-256 for Linux x86-64, Linux arm64 and macOS arm64 (#63). The Linux ones are the binaries of the images: they need only glibc 2.34.

## [2026-12-23] fix | The Linux binary ran only with glibc 2.36

0.3.0 shipped saying 2.34, checked by reading version names. RELR relocations add `GLIBC_ABI_DT_RELR`, which has no number. The image now builds with `BLOOD_NO_RELR=1`, and `scripts/package` runs the binary on a glibc 2.34 system.

## [2026-12-23] fix | Images of dot folders on GitHub Pages

An image, logo or stylesheet below a dot name is published under `dot-` (#46), because the upload action of the Pages recipe leaves dot names out. The test removes what that action leaves out.

## [2026-12-23] fix | Output names that differ only in Unicode form

`é` as one character or as two is one name on every platform (#53). `folded` normalizes with generated tables.

## [2026-12-23] build | Blood 0.0.21

No code changed. The site of the Blood repository, 420 files, is the same byte for byte as with 0.0.19. The [known problems](blood-issues.md) are still there.

## [2026-12-24] feat | Links by page name

Trials on four public knowledge bases (#44) led to `[[page]]` links and a guide ([decision 13](decisions/0013-page-name-links.md)). The first version looked only at published pages, and a trial showed it open the wrong one: the page meant was excluded, and another had its name. The review found two inputs that took quadratic time.

## [2026-12-24] feat | Obsidian comments are left out

`%% … %%` was on 3,889 of 3,894 pages of a public vault (#82). It is now on 8, all of them in code ([decision 14](decisions/0014-obsidian-comments.md)).

## [2026-12-24] feat | Adapting the sidebar, raw HTML and page text

An attempt to redraw a hand-made docs site with 0.5.0 listed what was missing. 0.6.0 has the first three: sidebar entries with a label, an icon or a group (#87), kept classes and data attributes (#88, [decision 17](decisions/0017-kept-attributes.md)) and generated Markdown (#86, [decision 15](decisions/0015-generated-markdown.md)). The reviews found a menu that took 246 s to read and a `keep` list that took 117 s; both are now fast or refused.

## [2026-12-25] feat | An article also comes as parts

Themes no longer take the HTML apart to wrap or index sections ([decision 18](decisions/0018-page-parts.md)). Measuring it showed that builds are slow on a packed repository, before the change too (#104).

## [2026-12-25] fix | Packed repositories build as fast as loose ones

The check that a source file equals its commit looked each path up again in git's objects (#104). It now uses what `Checkout.pin` read. The slowest measured case went from 5.4 to 0.7 s: [performance.md](performance.md). The reviews found two ways to get a link without proof, both already in 0.6.0: names that are not UTF-8, and a submodule or symbolic link with the hash of a file. Both now get no link.

## [2026-12-25] feat | Folds are parts too

A theme can draw its own `<details>`: parts of kind `fold` and `fold-end` ([decision 18](decisions/0018-page-parts.md)). `page.html` did not change.

## [2026-12-25] ci | The release pull request follows every change

release-please rebuilt its pull request only when the changelog changed. A `docs:` fix (#110) left the one for 0.7.0 with the old text and in conflict. `always-update` rebuilds it after each push to `main`.

## [2026-12-25] build | Pull requests with pictures

A description starts with the problem and shows the change: the [pull-request skill](../.agents/skills/pull-request/SKILL.md). `scripts/capture.mjs` takes a picture or an animation of a built site, and `scripts/pr-media` keeps them on a branch of their own.

## [2026-12-25] feat | A repository's own scripts, on request

`[theme] scripts` names JavaScript files that pages load, published only with `--allow-scripts` ([decision 19](decisions/0019-own-scripts.md)). A page of the presets can no longer start a worker. `examples/chart/` draws a chart from a table.

## [2026-12-25] feat | Preview any built site

`hemadoc serve` is now `hemadoc preview`, and both names work. With a folder it serves a site that any tool built, and `--run` builds it on each change ([decision 20](decisions/0020-built-folders.md)). Both modes find `guide.html` for `/guide` and show a site's `404.html`.

## [2026-12-26] ci | A benchmark and a guard against getting slower

`scripts/bench.mjs` builds the same repositories every time and compares two binaries; CI runs it on each pull request (#116). Under load, the median or the best run alone differs by half between two runs of one binary, so a time must be worse in both: [performance.md](performance.md#the-limits-of-the-check).

## [2026-12-26] perf | Builds take half the memory

5,000 pages: from 777 to 376 MiB, with the same bytes written and no loss of time. Files as large as the site are written one page at a time, and texts are moved instead of copied: [performance.md](performance.md#lighter-builds). A build that fails on a full disk no longer leaves half a file.

## [2026-12-26] fix | One page of headings no longer makes a huge site

A page has 10,000 headings with an anchor and 10,000 code blocks with a card at most (#102). Later ones are drawn plain, and `page-limit` says from which line. A 4 MB page of empty headings went from 1,369 to 115 MiB, its site from 776 to 52 MB: [performance.md](performance.md#one-page-of-4-mb). The plain blocks showed an older fault: a `<pre>` written as HTML made the whole page scroll sideways on a phone. It scrolls by itself now.

## [2026-12-26] docs | hemadoc beside seven other tools

`scripts/compare.mjs` builds the same pages with each tool in a container (#116). With search and coloured code hemadoc is fastest at 10, 1,000 and 5,000 pages, while Zola without them is faster at 1,000; MkDocs Material holds less memory at 5,000, and Docusaurus and VitePress run out of it at 5,000: [docs/performance.md](../docs/performance.md).

## [2026-12-26] fix | Anchors are the ones GitHub gives

Of 41 headings rendered by GitHub, 14 had the same anchor on a site; now 40 do. `## <img> Features` was `#features` and is `#-features`, as on GitHub, so a contents list written there works. Text taken from HTML also reads every named character (`&eacute;`) and keeps the words around a `<br>` apart (#109). An old link to such a heading from outside must be updated.

## [2026-12-26] fix | The small leftovers of the menu

A page can stand only once in a section, and the start button of the landing page passes over `unlisted` pages (#95). Cards, menu entries and folder sections are found by key instead of by reading all pages: reading a site of 5,000 pages in 5,000 folders takes 0.18 s instead of 0.50 s, and one with a plain menu 0.16 s instead of 0.23 s (`hemadoc content`, middle of three runs). The browser test now has two groups in one section.

## [2026-12-26] test | The browser test no longer overloads a small machine

A page sometimes stopped answering in the macOS job (#125). The test opened all of its 79 tabs at once: load averages of 66 to 227 on 3 cores, and the browser itself gave no answer. Now one part runs per core. On five macOS runners, with the other gate steps beside it: 30 of 34 runs had a pause of 20 s or more and 3 failed before, none of 70 after, in about half the time.

## [2026-12-26] fix | A link followed during a slow build opens

In the preview, a link followed while a build held up the answers led back to the page it was on (#133). When the build ended, both the new page and the reload script of the old one were answered, and the script's `location.reload()` cancelled the navigation. The script now sees that the page is being left and asks again later, which still reloads a page that stays. A link to a site that takes more than about half a second to answer can still be cancelled, as before.

## [2026-12-26] fix | A request during a slow build is answered

The preview builds and answers in one thread, and gives a request 2 s to arrive. The `http` package looks at the age of a connection before it reads from it, so after a build of more than 2 s it dropped a request that had arrived meanwhile on a connection from before the build. Chromium and Firefox recovered by themselves; a program got `ECONNRESET`. The clock of the connections now leaves out the time spent in builds, so a silent client also keeps its place until 2 s outside builds have passed. Found while looking for a `fetch failed` in the theme command test on macOS, which this may or may not have caused. That test now says why a request failed and what the preview printed.

## [2026-12-26] test | The gate runs as many steps at once as there are cores

One part per core in the browser test was not enough (#125): in a macOS job a page did not answer for a minute. The gate itself started ten steps at once, and two pauses seen in a cold repetition came at load averages of 57 and 63 on 3 cores. It now runs as many steps at once as there are cores. Whole gates on macOS, compiled anew each time, three in a row on each runner: 2 of 30 on 10 runners had a page silent for 20 s or more before, one of them red, and none of 45 on 15 runners after. Both came in a second or third round. That difference can still be chance (about 1 in 6), so #125 stays open. A first gate takes 141 s there instead of 123 s (middle run); with more than ten cores nothing changes.

## [2026-12-26] build | content.json only when asked

With a preset, a build no longer writes `content.json` unless `[content] publish = true` ([decision 22](decisions/0022-content-on-request.md)). `preview --theme` still gives it to the command. `scripts/bench.mjs` now measures the document from `hemadoc content`.

## [2026-12-26] build | Links for adapted snippets

A snippet that was changed on purpose can link to the code it came from: `file_contains` on an `[[example]]` names the text of the linked lines, `contains` that of the snippet, and the page says "adapted" (#90, [decision 21](decisions/0021-adapted-snippets.md)).

## [2026-12-26] build | The skill answers questions

The skill of hemadoc tells an agent how to answer a question from the docs, with its sources. A chat panel in the preview will not be built (#23, [decision 23](decisions/0023-no-chat-box.md)). The trial found that no page named the size limit of a page: [knowledge-base.md](../docs/knowledge-base.md) does now.

## [2026-12-26] build | Required sources

`[snippets] require_source = true` makes a snippet that no code backs a warning, with `ignore_languages` and `[[unsourced]]` for the exceptions (#90, [decision 24](decisions/0024-required-sources.md)). Excerpts were not built.

## [2026-12-26] measure | 0.11.0, and a rule to keep the docs current

The README, the docs and the chart hold the numbers of 0.11.0: 1,000 pages in 0.54 s and 48 MB, where 0.9.1 took 0.60 s and wrote 96 MB. The maintainer asked that they always follow the code, and that each release publishes the docs site: a rule in `AGENTS.md`, [what follows what](changes.md#keep-the-readme-and-the-docs-current), and two checks in the `release-check` skill.

## [2026-12-27] build | Bun runs the scripts

The maintainer prefers Bun to Node. The examples, the tests and CI use it now; hemadoc itself needs neither. Every test passed on both, and the example themes write the same bytes. Bun's gzip makes files up to 5% larger than Node's, so compressed sizes of before and after can't be compared: [performance.md](performance.md).

## [2026-12-27] toolchain | Blood 0.0.25

From 0.0.21 ([143](https://github.com/rbobillot/hemadoc/issues/143)). `pkg/syntax` now lexes YAML, TOML, Swift and Kotlin and reads `a#b` in YAML as the start of a comment, so hemadoc's own table wins over it: a build of this repository writes the same bytes as before. Two recorded problems are gone, the dropped proxy password and the `blood test` that did not end. Packages and build cache moved from `.blood/` to the user's cache folder.

## [2026-12-27] ci | New Blood releases propose themselves

A [workflow](../.github/workflows/blood.yml) runs `scripts/update-blood` twice a day and opens a pull request ([143](https://github.com/rbobillot/hemadoc/issues/143)). The job that runs the new toolchain can only read; the job that writes runs no Blood and checks the result against the release.

## [2026-12-27] build | A banner, a line after the article and a footer

`[slots]` puts Markdown files of the project on every page of a preset (#154, [decision 25](decisions/0025-slots.md)). Making it safe showed that broken HTML of an article could already push the outline and the pager out of the layout: raw HTML now ends elements where a browser would, and `scripts/test-frames.mjs` checks it in Chromium. The first version of that took quadratic time on deep nesting, found in review: the walks that look for what a new tag ends have a limit now.

## [2026-12-27] measure | 0.12.0

Builds as fast as 0.11.0, with the same memory and sizes ([performance.md](performance.md#the-benchmark)), so the README, the chart and the comparison keep their numbers.

## [2026-12-27] build | Tabs and charts, built in

`[plugins]` turns on `tabs` and `chart` ([144](https://github.com/rbobillot/hemadoc/issues/144), [decision 26](decisions/0026-built-in-plugins.md)). A link with a text fragment showed that the browser tells only the innermost closed tab, so a tab in a tab stayed shut: the script now opens all of them.

## [2026-12-27] build | Plugins from a folder of the project

A key of `[plugins]` with a folder adds a plugin of the project, with `--allow-scripts` ([144](https://github.com/rbobillot/hemadoc/issues/144), [decision 27](decisions/0027-own-plugins.md)). Review found that the example also acted in a banner, and that its dots sat 2 px off the line under `border-box`, which no test had measured.

## [2026-12-27] measure | 0.13.0

Builds as fast as 0.12.0, with the same memory and sizes ([performance.md](performance.md#the-benchmark)), so the README, the chart and the comparison keep their numbers.

## [2026-12-27] ci | The docs site is published on releases only

The released action builds the site, and between releases `hemadoc.toml` can use what it does not know: after #159 each `Docs` run failed until 0.13.0. `docs.yml` now skips every commit that is no release, so the site always describes the version that people can install.

## [2026-12-27] build | Mermaid blocks drawn during the build

`[plugins] mermaid` draws them into SVG with `pkg/mermaid` ([144](https://github.com/rbobillot/hemadoc/issues/144), [decision 28](decisions/0028-diagrams.md)). The rule of the preset that draws every `svg` as a small icon also reached the pictures, and the one that fits images to the article shrank wide ones on a phone.

## [2026-12-27] fix | Diagrams after their review

Pictures bring their own ground on paper and with forced colours, are held once during a build (100 pages at the picture limit: 447 to 254 MiB at the peak), a mapped diagram says why it lost its link, limit messages name the limit, and the docs say which colours are dropped and that wide text spills.

## [2026-12-27] measure | 0.14.0

Builds as fast as 0.13.0, with sites of the same size. The program is 4.57 MB instead of 3.80, so the README says 5 MB ([performance.md](performance.md#the-benchmark)).

## [2026-12-27] build | The frame of the playground

A code block becomes an editor that an engine of the project checks in a worker ([145](https://github.com/rbobillot/hemadoc/issues/145), [decision 29](decisions/0029-playground.md)). A test found that a build could empty the folder of the engine when `--out` named it, without the switch for scripts.

## [2026-12-27] build | Our own playground

The first example of the configuration page is checked by hemadoc itself, compiled to WebAssembly in the docs workflow (118 KB compressed). An engine can hold one for each language ([decision 30](decisions/0030-own-playground.md)).

## [2026-12-27] measure | 0.15.0

Builds as fast as 0.14.0, with sites of the same size and a program of 4.61 MB, so the README and the docs keep their numbers ([performance.md](performance.md#the-benchmark)).

## [2026-12-27] build | A search for long lists

`plugins.awesome` names a page whose list of links can then be searched by words and by category ([146](https://github.com/rbobillot/hemadoc/issues/146), [decision 31](decisions/0031-awesome-lists.md)).

## [2026-12-27] fix | The Safari test says when it cannot click

On a Mac with a locked screen, Safari hides its page and no mouse click arrives, so two checks failed with nothing wrong in the site. The test now refuses to start there, and has 25 minutes in Safari, where its parts take turns ([gate.md](gate.md#firefox-and-safari)).

## [2026-12-27] build | Stars and dates for a long list

`plugins.awesome` takes a table with `facts`, a JSON file whose values the core writes after the link of each entry, as one element of plain words. The reader can sort by stars or by the last commit ([146](https://github.com/rbobillot/hemadoc/issues/146), [decision 32](decisions/0032-facts-of-a-list.md)).

A row of a table with a head is an entry too, as an item of a list is, so the search, the facts and the sort reach the lists that are kept in tables.

## [2026-12-27] fix | The site test ran out of its time on macOS

One run on macOS reached the limit of 300 s, and the next took nearly as long. Nothing said where the time went, so the gate now prints it for each step. In one run on Linux, a part of the site test that waits for engines that never answer took 41 of its 71 seconds. It is seven parts now, with the same checks, and the test took 45 s.

On macOS it still took 242 s, with no part above 14: 275 parts on 3 cores are that much work. Twice as many at once saved 15 s of 95 on 3 cores here, and too many at once had made the browser silent (#125), so their number stays. The limit is 480 s now ([gate.md](gate.md#it-is-red)).

## [2026-12-27] fix | Two leftovers of the awesome lists

A table without a head in a cell of a table with one ended the outer row, so that row got no facts. And a list in a fold of an entry that holds a heading but no entry was neither searched nor shown with its entry: `plugin-awesome.js` took what holds a heading for what holds an entry.

## [2026-12-27] build | An MCP server with search and read

`hemadoc mcp` answers an agent that has no shell, from the docs of a local repository ([147](https://github.com/rbobillot/hemadoc/issues/147), [decision 33](decisions/0033-mcp.md)). On the 1,000 pages of the benchmark: the first answer after 0.46 s, a call in 2 ms, 107 MiB, and 160 MiB after reloads. With 5,000 source files beside them: 0.61 s, 11 ms a call, 162 MiB. A call costs one `stat` per tracked file.

## [2026-12-28] measure | 0.16.0 against 0.15.0

As fast, as small and as light on a site without the new plugin ([performance.md](performance.md)).

## [2026-12-28] test | The oldest browsers, run for real

The site test passes in Chrome 123 (1,948 checks, twice). A run at the same time as Firefox failed once: a page did not answer for 60 s. Firefox 127 fails 28 of 1,925, none of them a fault of a page ([gate.md](gate.md#firefox-and-safari)). Issue 125 is closed: 100 macOS gates in a row without a page that did not load.

## [2026-12-28] build | Footnotes

`[^1]` is drawn as on GitHub ([186](https://github.com/rbobillot/hemadoc/issues/186), [decision 34](decisions/0034-footnotes.md)). On the 1,000 pages of the benchmark, which hold footnotes, a build takes about 8% longer (0.46 s to 0.50 s) and writes 2% more; without footnotes time, memory and output are the same.

## [2026-12-28] build | GitHub wiki links and Home.md

`[text](Set-up)` opens the page with that name, and `Home.md` is the first page without a root README or `index.md` ([187](https://github.com/rbobillot/hemadoc/issues/187), [decision 35](decisions/0035-wiki-links.md)).

## [2026-12-28] build | Pictures by name, and wikis without configuration

`![[pump.png|200]]` shows the one image with that name, and a repository with a `Home.md` and no README or `docs/` is read as a wiki ([187](https://github.com/rbobillot/hemadoc/issues/187), [decision 36](decisions/0036-wiki-pictures.md)).

## [2026-12-28] measure | 0.18.0 beside the other tools

hemadoc was measured again in the containers of the comparison: 1,000 pages in 0.57 s, 76 MiB and 49 MB, where 0.11.0 took 0.54 s, 74 MiB and 48 MB. The difference is the footnotes, which every page there has. The README, the docs and the chart hold the new numbers.

## [2026-12-28] build | Links as GitHub finds them

Eight real wikis were built with 0.18.0. A link now finds its heading in any case, and a page such as `config.rb.md` by `config.rb` ([193](https://github.com/rbobillot/hemadoc/issues/193), [decision 37](decisions/0037-links-as-github-finds-them.md)).

## [2026-12-28] fix | The site test in Safari, with the plugins

Safari 27.3.1 showed two defects ([180](https://github.com/rbobillot/hemadoc/issues/180)): lists to choose from were 23 px high, and a link into a closed fold opened it but did not go there. The other failures were the test's own: it clicked while the page was scrolling or while another app was in front, and used the storage of an empty page ([gate.md](gate.md#firefox-and-safari)).
