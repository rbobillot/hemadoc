---
kind: decision
description: Why the stars and dates of a list come from a file of the repository, and why the core writes them into the page.
paths: [core/facts.blood, core/site.blood, theme/assets/plugin-awesome.js, examples/awesome]
checked: 870cdca
---

# 32. The facts of a list come from a file, and the build writes them

**Context.** [Issue 146](https://github.com/rbobillot/hemadoc/issues/146), after [decision 31](0031-awesome-lists.md). A reader of an awesome list wants to know which links are still alive: stars, the last commit, the licence, an archived flag. None of it is in the Markdown.

**Decision.**

- `plugins.awesome` also takes `{ page, facts }`. `facts` is a tracked JSON file from an address, as the list writes it, to `stars`, `updated`, `license` and `archived`.
- The `span` is one element of plain words, the same for every reader: `1,234 stars · last commit 2026-11 · MIT · archived`. The filter leaves out "stars" and "last commit", which the build wrote.
- The core writes a `span` after the link of each entry that has facts, in one pass over the HTML it rendered, so links written as HTML count too. An entry, in an item or a row, is what the script takes for one.
- The script sorts each list, and the rows of each table body, by itself and puts it back as written.
- Since this change a row of a table with a head is an entry too, by the rule of an item: [decision 31](0031-awesome-lists.md) counted items alone. Some lists hold most of their projects in tables, and a search that left every row on the page was wrong there. An ordinary table with links in its first column counts as well. A table without a head does not: lists lay out sponsors with one, above the list.
- The build asks nobody. A script in `examples/awesome/` writes the file, in a workflow of the list's repository.
- Dates are shown as written, never as an age, so a build stays reproducible.

**Not chosen.**

- A build that asks GitHub. It would need a token and the network, and give other bytes each day.
- A request from the page. The reader would tell GitHub what they read, and meet its limits.
- The script adding the facts from a data file. They would be missing without JavaScript, and be a second download.
- A star sign with words that only a screen reader is told. With 5,100 entries, the extra elements and the other font for `★` made the page ready in 371 ms, against 276 with one element and the sign, 240 without it, and 192 without facts (medians of 9, Chromium).

**Consequences.** The rule for an entry is written twice, in `core/facts.blood` and in `theme/assets/plugin-awesome.js`, and both must change together. The facts are as old as the last run of the workflow. The page grows, and so does the time it takes ([measured](../../docs/plugins.md#how-long-it-takes)).

**Evidence.** `core/facts_tests.blood`, the tests about facts in `core/config_tests.blood` and `core/site_tests.blood`, `scripts/test-cli`, `scripts/test-site.mjs` (`facts`) and `scripts/test-refresh.mjs`. On five awesome lists and a generated one, with facts for every address on GitHub, the core wrote a `span` on exactly the entries that the rule of the script gives in Chromium. Without `facts`, their pages had the same bytes as with the build before this change. Median build times of 9 runs, on an AMD Ryzen 5 6600H, before this change, then without and with facts: 16, 16 and 22 ms for 5,100 entries; Awesome Go 15, 15 and 19 ms.
