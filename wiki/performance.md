# Performance

Measured 2026-12-23 at commit `9e44eac`, release build, AMD Ryzen 5 6600H, Linux, best and worst of three runs.

| Repository | Time | Peak memory | Budget |
|---|---|---|---|
| 1,000 pages (7.9 MB), 5,000 source files (20 MB), 12,000 snippets, all linked | 1.84 to 1.90 s | 103 MB | 5 s, 250 MB |

Command: `hemadoc build --root REPO --repository o/r --out OUT`, memory from `VmHWM`. The repository is synthetic: 12 sections, links and snippets per page, each snippet present in one source file.

Its search index is 4.3 MB before compression, loaded on the first search. That is the first thing to improve for very large sites.

The budgets are goals. Nothing enforces them yet.
