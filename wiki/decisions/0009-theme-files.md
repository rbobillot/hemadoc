---
kind: decision
description: The options logo and css name repository files, and the core checks and publishes them so that every theme can use them.
paths: [core/site.blood, theme/theme.blood, docs/themes.md]
checked: 7bd4d5f
---

# 9. The core publishes the files a theme option names

**Context.** Theme options pass through the core untouched, and a theme may import `content` only ([decision 1](0001-four-packages.md)). So a theme cannot read the repository, and cannot copy a logo or a stylesheet.

**Decision.** The core knows two option names, `logo` and `css`. `add_theme_files` in `core/site.blood` requires a tracked file of the right type, refuses an unsafe SVG, and adds the file to `assets`. A wrong value fails the build instead of giving a warning.

**Consequences.** Custom themes get both files too, also with `preset = "none"`. The shape of `content.json` did not change. An option of another name that points to a file is not copied until the core learns it. Files that the stylesheet names are not copied.

**Evidence.** Pull request [10](https://github.com/rbobillot/hemadoc/pull/10) ("Both files are listed in `assets`, so custom themes get them too") and the test `a logo and a stylesheet are published for the theme`.

**Correction, 2026-12-23.** "Cannot read the repository" is true of the built-in themes only. See [what a theme can read](../modules/theme.md#what-a-theme-can-read).

**Correction, 2026-12-23.** The two options no longer pass untouched: in `content.json` they are paths in the site, which differ from the repository path when a name starts with a dot (`asset_path`).
