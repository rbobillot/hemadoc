---
kind: decision
description: Over 300 pages, a page lists its own section and at most 50 neighbours on each side, so a site does not grow with the square of its pages.
paths: [theme/theme.blood, scripts/test-themes.mjs]
checked: 7bd4d5f
---

# 6. Large sites list neighbours only

**Context.** A static sidebar repeats every page on every page. A site of 3,000 short pages took 31 s to build and 448 MB on disk.

**Decision.** Up to 300 pages, every page lists all pages. Above that, a page lists its own section, and one link for each other section. Both lists stop at 50 entries on each side and say how many more there are. The limits are `LARGE_SITE` and `NEIGHBOURS` in `theme/theme.blood`.

**Consequences.** The same site takes 0.4 to 0.5 s and 39 MB ([performance.md](../performance.md)). Previous, next and search still cover all pages. A reader cannot see the whole tree at once. `content.json` keeps the full navigation, so a custom theme meets the same problem and must solve it itself.

**Evidence.** Pull request [8](https://github.com/rbobillot/hemadoc/pull/8). Tested in `scripts/test-themes.mjs`, below `Large sites`. The numbers 300 and 50 have no recorded reason. [Issue 20](https://github.com/rbobillot/hemadoc/issues/20) asks a maintainer to confirm.
