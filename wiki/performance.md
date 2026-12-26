---
kind: record
description: Measured build times, memory and site sizes, with the budgets.
paths: [core, theme/theme.blood, scripts/bench.mjs, scripts/bench-repos.mjs, .github/workflows/ci.yml]
checked: 7bd4d5f
---

# Performance

Speed and low memory are key features. How to measure: the [performance skill](../.agents/skills/performance/SKILL.md).

## The benchmark

Measured 2026-12-26 with `scripts/bench.mjs dist/hemadoc`, release build of the code of commit `422ec08`, AMD Ryzen 5 6600H, Linux, load 2.2 to 2.6. Five timed runs each, one more for memory. The whole run took about a minute. [scripts/bench-repos.mjs](../scripts/bench-repos.mjs) makes the repositories: the same on every machine, committed and packed.

| Measure | 10 pages | 1,000 pages | 5,000 pages | 1,000 pages, 5,000 source files |
|---|---|---|---|---|
| Markdown, source files | 93 kB | 9.4 MB | 47 MB | 11.8 MB, 20 MB |
| Build time, median (best to worst) | 0.008 s (0.008 to 0.008) | 0.59 s (0.59 to 0.60) | 3.52 s (3.48 to 4.18) | 0.98 s (0.95 to 0.98) |
| Peak memory | 7.0 MiB | 168 MiB | 776 MiB | 281 MiB |
| Output | 0.93 MB | 95.6 MB | 508 MB | 167 MB |
| `content.json` (gzip) | 0.48 MB (55 kB) | 48 MB (5.4 MB) | 240 MB (27 MB) | 84 MB (11 MB) |
| Search index (gzip) | 82 kB (31 kB) | 8.3 MB (2.9 MB) | 41 MB (14.6 MB) | 8.3 MB (2.9 MB) |
| One page and what it loads (gzip) | 57 kB (17 kB) | 62 kB (18 kB) | 71 kB (19 kB) | 93 kB (19 kB) |
| `serve`, from a save to the new page | | | | 1.06 s (0.97 to 1.40) |

5,000 pages is the most hemadoc takes (`MAX_PAGES`). The snippets of the last repository are all linked (12,000); those of the others have no source.

Peak memory is `VmHWM`, read until the process ends. `ru_maxrss` from `wait4` gave 7.0, 168.0, 776.7 and 281.0 MiB.

A page has 9.4 kB of Markdown on average, against 6.3 kB in our own `docs/`. The words are made up, and chosen so that the text compresses like prose: the search index 2.8 to 1, as on our own site, and `content.json` 8.9 to 1, where our own gives 8.1. Not in these repositories, so a slower path there is not seen: `[[page]]` links, images, a configuration, a theme of the user's own, a history of more than one commit, and snippets without a match among 5,000 source files.

## Budgets

Proposed from the table, with room for a slower machine. Nothing enforces these numbers: CI only compares a change with its base.

| Repository | Build time | Peak memory |
|---|---|---|
| 10 pages | 0.1 s | 20 MiB |
| 1,000 pages | 1 s | 200 MiB |
| 5,000 pages | 6 s | 900 MiB |
| 1,000 pages, 5,000 source files | 2 s | 350 MiB |

With `serve`, a save shows within 2 s on the last one.

The budget set before, 5 s and 250 MB for 1,000 pages with 5,000 source files, was measured on another synthetic repository. This one is over its memory: 281 MiB is 295 MB.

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

[docs/performance.md](../docs/performance.md) has the results and the method, [wiki/data/compare.json](data/compare.json) every run. `scripts/compare.mjs` measures again; it is not a gate step, and needs Docker. Measured 2026-12-26: the other tools at commit `ca6c747`, hemadoc at `f1ae349` (0.9.1), hemadoc built in the container with `BLOOD_CPU=generic`, on cores 0, 2, 4 and 6 of the AMD Ryzen 5 6600H, under the gate's lock, one tool at a time, load 1.5 to 4 from other work.

What this shows for hemadoc itself: at 5,000 pages it holds 372 MiB, a fifth more than MkDocs Material, and writes 508 MB, a little more than mdBook and MkDocs Material with a section sidebar.

What made the numbers wrong or hard to read, so as not to do it again:

- A full sidebar in every page explains much of the others' time and size. Compare both ways, and name a theme with its tool: 9.6 s for Hugo is the Book theme's menu (2.1 s with it emptied, `--templateMetrics`).
- A first run that reads an image from disk took up to twice as long: each tool gets one uncounted run.
- Starlight at 5,000 pages does not fail the same way each time: repeat a failure near a limit before publishing it.

To remove what a run leaves in Docker: the images with the label `hemadoc-compare`, and the builder if one was made for it.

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
