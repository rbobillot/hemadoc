---
kind: record
description: Measured build times, memory and site sizes, with the budgets.
paths: [core, theme/theme.blood, scripts/bench.mjs, scripts/bench-repos.mjs, .github/workflows/ci.yml]
checked: 7bd4d5f
---

# Performance

Speed and low memory are key features. How to measure: the [performance skill](../.agents/skills/performance/SKILL.md).

## The benchmark

Measured 2026-12-26 with `scripts/bench.mjs dist/hemadoc`, release build of the code of commit `3dde8f6`, AMD Ryzen 5 6600H, Linux, load 1 to 2.4. Five timed runs each, one more for memory. The whole run took 59 s. [scripts/bench-repos.mjs](../scripts/bench-repos.mjs) makes the repositories: the same on every machine, committed and packed.

| Measure | 10 pages | 1,000 pages | 5,000 pages | 1,000 pages, 5,000 source files |
|---|---|---|---|---|
| Markdown, source files | 63 kB | 6.3 MB | 31 MB | 8.8 MB, 20 MB |
| Build time, median (best to worst) | 0.007 s (0.007 to 0.008) | 0.47 s (0.46 to 0.48) | 2.74 s (2.72 to 3.68) | 0.88 s (0.87 to 0.89) |
| Peak memory | 6.6 MiB | 128 MiB | 612 MiB | 258 MiB |
| Output | 0.74 MB | 75 MB | 407 MB | 146 MB |
| `content.json` (gzip) | 0.36 MB (34 kB) | 36 MB (3.3 MB) | 181 MB (16.5 MB) | 72 MB (6.9 MB) |
| Search index (gzip) | 58 kB (16 kB) | 5.8 MB (1.4 MB) | 29 MB (7.2 MB) | 5.8 MB (1.4 MB) |
| One page and what it loads (gzip) | 54 kB (15 kB) | 59 kB (16 kB) | 67 kB (17 kB) | 89 kB (17 kB) |
| `serve`, from a save to the new page | | | | 1.11 s (1.05 to 1.28) |

5,000 pages is the most hemadoc takes (`MAX_PAGES`). The snippets of the last repository are all linked (12,000); those of the others have no source.

Peak memory is `VmHWM`, read until the process ends. A small C program that reads `ru_maxrss` from `wait4` gave 6.59, 128.59, 612.15 and 257.58 MiB.

## Budgets

Proposed from the table, with room for a slower machine. Nothing enforces these numbers: CI only compares a change with its base.

| Repository | Build time | Peak memory |
|---|---|---|
| 10 pages | 0.1 s | 20 MiB |
| 1,000 pages | 1 s | 200 MiB |
| 5,000 pages | 6 s | 900 MiB |
| 1,000 pages, 5,000 source files | 2 s | 350 MiB |

With `serve`, a save shows within 2 s on the last one.

The budget set before, 5 s and 250 MB for 1,000 pages with 5,000 source files, was measured on another synthetic repository. This one is over its memory: 258 MiB is 270 MB.

## The limits of the check

`scripts/bench.mjs BASE CHANGE --check` fails on a loss above both a ratio and a floor. A time must be above them in the median and in the best run.

| | Fails above | Same binary against itself, the largest difference |
|---|---|---|
| Time | +25% and 50 ms | 3.3% in the median and 4.8% in the best run; 12% on 10 pages, which is 1 ms |
| Peak memory | +10% and 8 MiB | 0.4%; 1.6% on 10 pages |
| Sizes | +5% and 2 kB | 0: the same bytes |

The evidence is 14 comparisons of one binary with a copy of itself, 2026-12-25 and 26, same machine: eight on all cores (load 1.7 to 4.4), six held to four CPUs of which two ran busy loops. Those six are why a time needs both numbers: the median alone differed by up to 54% and the best run alone by up to 58%, when one side got a free core more often. Both together differed by 1.4% at most on 1,000 pages and more. The table's second column is from the eight, and from all 14 for memory and sizes.

Seen failing on purpose: every page rendered twice (+28% time on 1,000 pages), every page's HTML kept four more times (+41% memory), and a file added to a site of 10 pages (+8.1% output). Rendering twice is only just above the limit, so a loss of a fifth passes. So does a slow loss over several pull requests.

The time of `serve` is shown and not checked: the preview looks for changes every half second, so it varies by that much.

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
