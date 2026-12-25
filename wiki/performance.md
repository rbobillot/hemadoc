---
kind: record
description: Measured build times, memory and site sizes, with the budgets.
paths: [core, theme/theme.blood]
checked: 7bd4d5f
---

# Performance

Measured 2026-12-23 at commit `9e44eac`, release build, AMD Ryzen 5 6600H, Linux, best and worst of three runs.

| Repository | Time | Peak memory | Budget |
|---|---|---|---|
| 1,000 pages (7.9 MB), 5,000 source files (20 MB), 12,000 snippets, all linked | 1.84 to 1.90 s | 103 MB | 5 s, 250 MB |

A site of 3,000 short pages takes 0.4 to 0.5 s to build and 39 MB on disk. Before [decision 6](decisions/0006-large-site-sidebars.md) it took 31 s and 448 MB. With 3,000 sections of one page it takes 0.6 s and 48 MB. The commit and command of these runs were not recorded; they come from pull request [8](https://github.com/rbobillot/hemadoc/pull/8).

Command: `hemadoc build --root REPO --repository o/r --out OUT`, memory from `VmHWM`. The repository is synthetic: 12 sections, links and snippets per page, each snippet present in one source file.

Its search index is 4.3 MB before compression, loaded on the first search. That is the first thing to improve for very large sites.

Commit `9e44eac` is on the branch `feat/themes`, not in the history of the integration branch: pull requests are squashed.

The budgets are goals. Nothing enforces them yet.

## Page parts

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

## Loose and packed git objects

Measured 2026-12-25, release builds, AMD Ryzen 5 6600H, Linux, best and worst of three runs. Clones are normally packed. "After" is the change for issue [104](https://github.com/rbobillot/hemadoc/issues/104), on top of `330b352`, so without `page.parts`; "before" is the released 0.6.0. Each repository has 1,000 pages, 5,000 source files and 12,000 snippets, all linked, and both versions write the same site.

| Source files | Objects | Before | After |
|---|---|---|---|
| in 100 folders | loose | 1.12 to 1.20 s | 0.65 to 0.68 s |
| in 100 folders | packed | 2.46 to 2.60 s | 0.64 to 0.68 s |
| in one folder | loose | 3.31 to 3.39 s | 0.62 to 0.66 s |
| in one folder | packed | 5.03 to 5.36 s | 0.61 to 0.66 s |

Peak memory is 183 MB in all of them. Together with `page.parts`, the packed repository with 100 folders takes 0.72 to 0.78 s and 202 MB. The time went into looking up each source file in the pinned commit again; `Checkout.pin` now keeps what it read. The issue has slower figures for the same shape, from another synthetic repository.

## History of `hemadoc check`

Measured 2026-12-23 on an Apple silicon Mac, `/usr/bin/time`, three runs, with `hemadoc check --root REPO`.

| Repository | First-parent commits | Time, whole check |
|---|---|---|
| hemadoc | 10 | 0.03 s |
| rust-analyzer, 37 pages | 13,180 | 0.59 s |
| rust-analyzer, one page last changed 3,736 commits back, so the walk stops at 2,000 | 13,180 | 0.50 to 0.53 s |

A limit on commits does not bound their size. With root trees of 200,000 entries in 2,000 old commits, one run took 0.37 s and 297 MB (one measurement), stopped by `MAX_TREE_BYTES`. A reviewer measured 21 s and 620 MB on the same shape before that limit.
