---
kind: record
description: Measured build times, memory and site sizes, with the budgets.
paths: [core, theme/theme.blood, scripts/bench.mjs, scripts/bench-repos.mjs, .github/workflows/ci.yml]
checked: ff927b8
---

# Performance

Speed and low memory are key features. How to measure: the [performance skill](../.agents/skills/performance/SKILL.md).

## The benchmark

Measured 2026-12-26 with `scripts/bench.mjs dist/hemadoc`, release build of commit `ff927b8` with the version set to 0.11.0, AMD Ryzen 5 6600H, Linux, load 2 to 3. Five timed runs each, one more for memory. The whole run took about a minute. [scripts/bench-repos.mjs](../scripts/bench-repos.mjs) makes the repositories: the same on every machine, committed and packed.

| Measure | 10 pages | 1,000 pages | 5,000 pages | 1,000 pages, 5,000 source files |
|---|---|---|---|---|
| Markdown, source files | 93 kB | 9.4 MB | 47 MB | 11.8 MB, 20 MB |
| Build time, median (best to worst) | 0.008 s (0.007 to 0.008) | 0.48 s (0.47 to 0.49) | 2.71 s (2.67 to 2.76) | 0.81 s (0.80 to 0.82) |
| Peak memory | 6.3 MiB | 78 MiB | 370 MiB | 138 MiB |
| Peak memory of `hemadoc content` | 6.4 MiB | 80 MiB | 377 MiB | 138 MiB |
| Output | 0.45 MB | 47.6 MB | 268 MB | 82.9 MB |
| `content.json` (gzip) | 0.48 MB (55 kB) | 48 MB (5.4 MB) | 240 MB (27 MB) | 84 MB (11 MB) |
| Search index (gzip) | 82 kB (31 kB) | 8.3 MB (2.9 MB) | 41 MB (14.6 MB) | 8.3 MB (2.9 MB) |
| One page and what it loads (gzip) | 57 kB (17 kB) | 62 kB (18 kB) | 71 kB (19 kB) | 93 kB (19 kB) |
| `serve`, from a save to the new page | | | | 0.95 s (0.72 to 1.23) |

0.12.0 (`6a360ac`) against the released 0.11.0, 2026-12-27, both for a generic processor, taking turns, five timed runs each, another program busy on one core: 0.54 s and 0.54 s for 1,000 pages, 3.21 s and 3.39 s for 5,000 (best runs 3.10 s and 2.98 s), 0.90 s and 0.91 s with 5,000 source files, memory within 1% on these. `serve` took 0.87 s and 1.00 s from a save to the new page (0.75 to 1.15, 0.83 to 1.48), within its half second of variation. The table above was not measured again.

0.13.0 (`68b9d22`) against the released 0.12.0, the same day and in the same way, with no plugin on: 0.49 s and 0.47 s for 1,000 pages, 2.78 s and 2.96 s for 5,000, 0.82 s and 0.81 s with 5,000 source files, memory within 1%, sizes the same. `serve` took 1.21 s and 1.02 s in five runs, and 0.97 s and 0.93 s in twelve with the order of the two swapped, within its half second of variation.

0.14.0 (`272336d`) against the released 0.13.0, the same day and in the same way, with no plugin on, beside other programs (a load of 6 to 9 on 12 threads): 0.51 s and 0.50 s for 1,000 pages, 2.97 s and 3.37 s for 5,000 (best runs 2.80 s and 2.90 s), 0.81 s and 0.82 s with 5,000 source files, sizes the same. Peak memory is about 1 MiB higher, 7.3 MiB and not 6.2 for 10 pages, and the same for 5,000: the program itself grew from 3.80 to 4.57 MB, all of it the code that lays out diagrams. `serve` took 1.05 s and 1.10 s.

0.15.0 (`5561898`) against the released 0.14.0, the same day and in the same way, without a playground: 0.49 s and 0.48 s for 1,000 pages, 2.84 s and 2.81 s for 5,000 (best 2.79 s and 2.75 s, worst 5.57 s and 2.85 s), 0.81 s and 0.81 s with 5,000 source files (0.79 s and 0.79 s in thirty runs), memory within 1 MiB, sizes the same. The program grew from 4.58 to 4.61 MB. `serve` took 1.06 s and 0.97 s, then 1.10 s and 1.14 s when measured again, eight saves each time: within its half second of variation.

0.16.0 (`8f675ca`, before its version was set) against the released 0.15.0, on 2026-12-28 and in the same way, without `plugins.awesome`: 0.46 s and 0.48 s for 1,000 pages, 2.63 s and 2.73 s for 5,000, 0.76 s and 0.80 s with 5,000 source files, memory within 1 MiB, sizes the same. `serve` took 1.00 s and 1.12 s. So nothing got slower. The 4% in its favour prove no gain: the released program was built on GitHub, the other one on this machine. What the plugin itself costs is in [plugins](../docs/plugins.md).

0.17.0 (`ace9587`, before its version was set) against the released 0.16.0, the same day and in the same way: 0.46 s and 0.48 s for 1,000 pages, 2.65 s and 2.75 s for 5,000, 0.77 s and 0.80 s with 5,000 source files, the same memory and sizes. `serve` took 0.93 s and 1.05 s, within its half second of variation. Again no gain is claimed, for the same reason. The program grew from 4.71 to 4.95 MB, now that `hemadoc mcp` is in it. The speed of that command is in the [log](log.md): 0.46 s to the first answer on 1,000 pages, then 2 ms a call.

0.18.0 (a build of pull request 191 before its last fixes, which touch only how a repository is read) against the released 0.17.0, the same day and in the same way, seven timed runs each: 0.51 s and 0.46 s for 1,000 pages, 2.83 s and 2.67 s for 5,000, 0.80 s and 0.77 s with 5,000 source files. Peak memory is 81 and 79 MiB, 382 and 371, 141 and 139. **This is slower, by 4 to 9%, and it is the price of footnotes**: each page of the benchmark has several, which earlier versions left as plain text. A page without `[^` is not parsed an extra time. The output grew by 1 to 2% for the same reason, a page and what it loads from 18.4 to 18.8 kB (gzip). `serve` took 0.97 s and 0.98 s. The program grew from 4.95 to 5.03 MB. In the containers of the [comparison](../docs/performance.md), the release itself took 0.57 s, 76 MiB and 49 MB for 1,000 pages, where 0.11.0 took 0.54 s, 74 MiB and 48 MB.

The gzip sizes were made with Node's zlib. The benchmark runs on Bun since 2026-12-27, whose gzip gives up to 5% more for the same bytes: 5.64 MB, not 5.40, for `content.json` of 1,000 pages. Times, memory and plain sizes agree on both.

5,000 pages is the most hemadoc takes (`MAX_PAGES`). The snippets of the last repository are all linked (12,000); those of the others have no source.

Peak memory is `VmHWM`, read until the process ends. On the build before [Lighter builds](#lighter-builds) it gave 7.0, 168, 776 and 281 MiB, and `ru_maxrss` from `wait4` gave 7.0, 168.0, 776.7 and 281.0.

The `content.json` row is the size of the document as `hemadoc content` prints it: a build with a preset does not write it ([decision 22](decisions/0022-content-on-request.md)).

A page has 9.4 kB of Markdown on average, against 6.3 kB in our own `docs/`. The words are made up, and chosen so that the text compresses like prose: the search index 2.8 to 1, as on our own site, and `content.json` 8.9 to 1, where our own gives 8.1. Not in these repositories, so a slower path there is not seen: `[[page]]` links, images, a configuration, a theme of the user's own, the time that writing `content.json` takes (its memory is measured), a history of more than one commit, and snippets without a match among 5,000 source files.

## Budgets

Proposed when 1,000 pages took 168 MiB, with room for a slower machine, and not lowered since. Nothing enforces these numbers: CI only compares a change with its base.

| Repository | Build time | Peak memory |
|---|---|---|
| 10 pages | 0.1 s | 20 MiB |
| 1,000 pages | 1 s | 200 MiB |
| 5,000 pages | 6 s | 900 MiB |
| 1,000 pages, 5,000 source files | 2 s | 350 MiB |

With `serve`, a save shows within 2 s on the last one.

The budget set before, 5 s and 250 MB for 1,000 pages with 5,000 source files, was measured on another synthetic repository. This one was over its memory with 281 MiB (295 MB), and is within it with 138 MiB (144 MB).

## The limits of the check

`scripts/bench.mjs BASE CHANGE --check` fails on a loss above both a ratio and a floor. A time must be above them in the median and in the best run.

| | Fails above | Same binary against itself, the largest difference |
|---|---|---|
| Time | +25% and 50 ms | 3.3% in the median and 4.8% in the best run; 12% on 10 pages, which is 1 ms |
| Peak memory | +10% and 8 MiB | 0.4%; 1.6% on 10 pages |
| Sizes | +5% and 2 kB | 0: the same bytes |

The evidence is 14 comparisons of one binary with a copy of itself, 2026-12-25 and 26, same machine, on repositories with shorter pages and fewer words: eight on all cores (load 1.7 to 4.4), six held to four CPUs of which two ran busy loops. Those six are why a time needs both numbers: the median alone differed by up to 54% and the best run alone by up to 58%, when one side got a free core more often. Both together differed by 1.4% at most on 1,000 pages and more. The table's second column is from the eight, and from all 14 for memory and sizes. The raw results were not kept. A reviewer compared eight more times, seven of them under load: both together differed by 1.6% at most, and the large swings of one number did not come back.

The [first run on GitHub](https://github.com/rbobillot/hemadoc/actions/runs/51866079412/job/160352027490) compared two builds of the same product code: medians within 0.1% from 1,000 pages up and 2.3% on 10 pages, memory within 1.2%, in 3 min 15 s with both builds.

Seen failing on purpose, on the same repositories: every page rendered twice (+28% time on 1,000 pages), every page's HTML kept four more times (+41% memory), and a file added to a site of 10 pages (+8.1% output). Rendering twice is only just above the limit, so a loss of a fifth passes. So does a slow loss over several pull requests. So does almost any loss on 10 pages: 40 ms more on each build is six times as long, and below the floor.

The script runs the binary of the base too. A pull request that renames a file it measures, or an option it uses, must teach `bench.mjs` both names, or the job fails. A `Performance-cost` line does not help there.

The time of `serve` is shown and not checked: the preview looks for changes every half second, so it varies by that much.

## Beside other tools

[docs/performance.md](../docs/performance.md) has the results and the method, [wiki/data/compare.json](data/compare.json) every run. `scripts/compare.mjs` measures again; it is not a gate step, and needs Docker. Measured 2026-12-26: the other tools with the set-ups in this repository, hemadoc again on 2026-12-28 at `d73cc5d`, the head of the release pull request of 0.18.0, built in the container with `BLOOD_CPU=generic`, on cores 0, 2, 4 and 6 of the AMD Ryzen 5 6600H, under the gate's lock, one tool at a time, load 1.5 to 4 from other work, and 2 for hemadoc.

What this shows for hemadoc itself: at 5,000 pages it holds 377 MiB, more than MkDocs Material (315) and than Zola without search or colours (280). Zola without them is also faster at 1,000 pages. Since a preset no longer writes `content.json` it writes the smallest site of all at every size, with its own sidebar: 273 MB at 5,000 pages, where 0.9.1 wrote 508.

What made the numbers wrong or hard to read, so as not to do it again:

- A full sidebar in every page explains much of the others' time and size. Compare both ways, and name a theme with its tool: 9.6 s for Hugo is the Book theme's menu (2.1 s with it emptied, `--templateMetrics`).
- A setting turned on for one tool must be stated as a rule, applied to every tool, and its cost shown. Zola and VitePress had search turned on while the page said nothing was tuned, and MkDocs Material and Docusaurus were left without the code colours the others had: check each feature in a browser, not in the configuration (`compare.mjs` does, at 10 pages).
- A first run that reads an image from disk took up to twice as long: each tool gets one uncounted run.
- Starlight at 5,000 pages does not fail the same way each time: repeat a failure near a limit before publishing it.

To remove what a run leaves in Docker: the images with the label `hemadoc-compare`, and the builder if one was made for it.

## Lighter builds

Measured 2026-12-26 on the repositories of the benchmark, with the build before (`ca6c747`) and after taking turns: five timed runs each, one more for memory, same machine, load about 3. The raw results are not in the repository.

| | Time before | Time after | Memory before | Memory after |
|---|---|---|---|---|
| 10 pages | 0.012 s | 0.012 s | 7.0 MiB | 6.3 MiB |
| 1,000 pages | 0.592 s | 0.547 s | 167.9 MiB | 79.9 MiB |
| 5,000 pages | 3.515 s | 3.196 s | 776.7 MiB | 376.2 MiB |
| 1,000 pages, 5,000 source files | 0.979 s | 0.955 s | 281.5 MiB | 137.6 MiB |

Both write the same bytes: compared file by file on four repositories (this one, the two with 1,000 pages, and 2,500 pages of odd Markdown), each with `grove`, `paper` and `none`.

Each step against the one before it, peak memory in MiB:

| Step | 1,000 pages | and 5,000 source files |
|---|---|---|
| Write `content.json` one page at a time, first | 168.1 to 122.1 | 281.2 to 201.5 |
| Move titles, headings, text and snippets to the page instead of copying them | 122.1 to 112.8 | 201.6 to 169.0 |
| Write the search index one page at a time | 113.0 to 93.7 | 168.9 to 159.4 |
| Keep texts in buffers of their size ([why](blood-issues.md)) | 94.1 to 81.9 | 159.5 to 153.1 |
| Free the snippet matcher before highlighting | 82.0 to 81.7 | 153.5 to 146.8 |
| Build `graph.json` in one buffer | 81.6 to 79.8 | 147.3 to 137.4 |

No step made the build slower beyond the noise. One binary against itself differed by 0.1 MiB at most. Tried and undone: `escapes_bracket` without a list, 80.1 to 79.5 and 137.5 to 137.8 MiB.

`preview` gains little, because it keeps the whole site in memory: 241 to 222 MiB for 1,000 pages after the first build, and 336 to 314 MiB after a rebuild (two runs each, by the reviewer). `hemadoc content` went from 238 to 80 MiB.

Also tried and undone: every file written under another name and then renamed. 1,000 pages took 0.596 s instead of 0.546 s, so only the two files written in pieces are.

What is left is mostly the `Site` itself, which holds each article as `html` and again as `parts`. The bytes written did not change ([proposals](backlog.md#fewer-bytes)):

| Bytes written, MB | 1,000 pages | and 5,000 source files |
|---|---|---|
| `content.json` | 48.0 | 83.8 |
| Everything | 95.6 | 166.7 |

## One page of 4 MB

What one page near the limit (`MAX_MARKDOWN`) can cost. Measured 2026-12-26 for issue [102](https://github.com/rbobillot/hemadoc/issues/102), release builds of `f7d9f10` (in pull request 122) and of the change on it, AMD Ryzen 5 6600H, Linux, one run for each shape. The site has two more, tiny pages. "Report" is what the build prints.

| The page repeats | Peak memory | Time | Site | Report |
|---|---|---|---|---|
| Pages of the benchmark, joined: a normal page | 74 MiB | 0.2 s | 35 MB | 0.4 MB |
| `##`, before the limit | 1,369 MiB | 5.0 s | 776 MB | |
| `##`, now | 115 MiB | 0.7 s | 52 MB | |
| `a` over `-`, before | 996 MiB | 3.6 s | 532 MB | |
| `a` over `-`, now | 100 MiB | 0.6 s | 50 MB | |
| An empty fenced block, before | 855 MiB | 3.6 s | 490 MB | 34 MB |
| An empty fenced block, now | 115 MiB | 0.2 s | 51 MB | 0.7 MB |
| An indented block, before | 800 MiB | 3.3 s | 438 MB | 28 MB |
| An indented block, now | 142 MiB | 0.5 s | 58 MB | 0.7 MB |

The limit is 10,000 headings and 10,000 code blocks (`MAX_MARKED`). At 10,000 short headings with paragraphs after them a page takes 109 MiB and 0.8 s, and at 10,000 blocks of three lines 107 MiB and 0.8 s. With headings of 375 plain letters it takes 159 MiB and an 86 MB site. Worse ones exist: 10,055 headings of 380 quote marks, which HTML writes with more bytes, take 239 MiB and 146 MB, and 10,987 headings with as many highlighted blocks 286 MiB and 186 MB (measured by the reviewer).

**Why 10,000.** Of 61 large public documents (changelogs, API references, books in one file), the one with the most headings is the changelog of aws-sdk-go, with 3,820. The C++ Core Guidelines have 2,627 headings and the most code blocks, 934. `hemadoc content` counted them. All 61 build to the same bytes with the limit and without.

Other shapes cost less than these did before the limit, and have none. The worst are in the [backlog](backlog.md#one-page-that-costs-much).

## Earlier measurements

### First budget

Measured 2026-12-23 at commit `9e44eac`, release build, AMD Ryzen 5 6600H, Linux, best and worst of three runs.

| Repository | Time | Peak memory | Budget |
|---|---|---|---|
| 1,000 pages (7.9 MB), 5,000 source files (20 MB), 12,000 snippets, all linked | 1.84 to 1.90 s | 103 MB | 5 s, 250 MB |

A site of 3,000 short pages takes 0.4 to 0.5 s to build and 39 MB on disk. Before [decision 6](decisions/0006-large-site-sidebars.md) it took 31 s and 448 MB. With 3,000 sections of one page it takes 0.6 s and 48 MB. The commit and command of these runs were not recorded; they come from pull request [8](https://github.com/rbobillot/hemadoc/pull/8).

Command: `hemadoc build --root REPO --repository o/r --out OUT`, memory from `VmHWM`. The repository is synthetic: 12 sections, links and snippets per page, each snippet present in one source file.

Its search index is 4.3 MB before compression, loaded on the first search. That is the first thing to improve for very large sites.

Commit `9e44eac` is on the branch `feat/themes`, not in the history of the integration branch: pull requests are squashed.

### Page parts

Measured 2026-12-25 for [decision 18](decisions/0018-page-parts.md), before and after `page.parts`, by the reviewer of the change. Release builds of commit `6695e3e` and of the change on it, run alternately, AMD Ryzen 5 6600H, load 0.8 to 1.5. The repository is synthetic: 1,000 pages (7.9 MB), 5,000 source files (20.3 MB), 12,000 snippets, all linked. It is not the one of the first table.

| Git objects, source layout | Runs each | Before | After |
|---|---|---|---|
| Loose, 100 folders | 5 | 0.94 to 0.95 s | 1.00 to 1.01 s |
| Loose, one folder | 5 | 2.72 to 2.75 s | 2.77 to 2.80 s |
| Packed, 100 folders | 3 | 5.83 to 6.34 s | 6.00 to 6.11 s |
| Packed, one folder | 5 | 8.54 to 9.36 s | 8.59 to 9.18 s |

| | Before | After |
|---|---|---|
| Peak memory | 154 to 155 MB | 187 to 188 MB |
| `content.json` | 33.7 to 33.8 MB | 53.9 to 54.0 MB |

Memory is within budget. The 5 s were missed on packed repositories, before and after. The cause was older than this change, and is gone: see the next section.

### Loose and packed git objects

Measured 2026-12-25, release builds, AMD Ryzen 5 6600H, Linux, best and worst of three runs. Clones are normally packed. "After" is the change for issue [104](https://github.com/rbobillot/hemadoc/issues/104), on top of `330b352`, so without `page.parts`; "before" is the released 0.6.0. Each repository has 1,000 pages, 5,000 source files and 12,000 snippets, all linked, and both versions write the same site.

| Source files | Objects | Before | After |
|---|---|---|---|
| in 100 folders | loose | 1.12 to 1.20 s | 0.65 to 0.68 s |
| in 100 folders | packed | 2.46 to 2.60 s | 0.64 to 0.68 s |
| in one folder | loose | 3.31 to 3.39 s | 0.62 to 0.66 s |
| in one folder | packed | 5.03 to 5.36 s | 0.61 to 0.66 s |

Peak memory is 183 MB in all of them. Together with `page.parts`, the packed repository with 100 folders takes 0.72 to 0.78 s and 202 MB. The time went into looking up each source file in the pinned commit again; `Checkout.pin` now keeps what it read. The issue has slower figures for the same shape, from another synthetic repository.

### History of `hemadoc check`

Measured 2026-12-23 on an Apple silicon Mac, `/usr/bin/time`, three runs, with `hemadoc check --root REPO`.

| Repository | First-parent commits | Time, whole check |
|---|---|---|
| hemadoc | 10 | 0.03 s |
| rust-analyzer, 37 pages | 13,180 | 0.59 s |
| rust-analyzer, one page last changed 3,736 commits back, so the walk stops at 2,000 | 13,180 | 0.50 to 0.53 s |

A limit on commits does not bound their size. With root trees of 200,000 entries in 2,000 old commits, one run took 0.37 s and 297 MB (one measurement), stopped by `MAX_TREE_BYTES`. A reviewer measured 21 s and 620 MB on the same shape before that limit.
