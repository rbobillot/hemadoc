---
kind: decision
description: Why a long list of links is searched in the page as it is, and why a key names the page.
paths: [core/config.blood, core/site.blood, theme/theme.blood, theme/assets/plugin-awesome.js]
checked: 002a51a
---

# 31. A long list is searched in the page as it is

**Context.** [Issue 146](https://github.com/rbobillot/hemadoc/issues/146). An awesome list is one README with thousands of links. A reader looks for one of them, and the search of the site finds pages, not entries.

**Decision.**

- `plugins.awesome` names the page that holds the list, as a path in the repository. A value that is no page of the site is an error.
- The Markdown does not change and needs no `div`: a list that others maintain is published without a commit to it.
- The core only adds `awesome` to the `Page.plugins` of that page. The name is taken, as `playground` is.
- The script reads the HTML of the article and hides what does not match. There is no data file, no request, and no HTML built from text.
- An entry is an item whose first link to the web, outside its nested lists, has no text before it. A category is a heading above entries, other than the title of the page.

**Not chosen.**

- A `<div data-awesome>` around the list, as for [built-in plugins](0026-built-in-plugins.md). The list is most of the file, and its title and table of contents would have to be kept out by hand.
- An index made by the build. It would hold the list a second time.

**Consequences.** The whole list is in the page, so its size bounds what this can do. Stars, dates, licences and sorting are not in the Markdown, and are not built. A custom theme brings its own search.

**Evidence.** The tests about `awesome` in `core/config_tests.blood` and `core/site_tests.blood`, and its parts in `scripts/test-cli` and `scripts/test-site.mjs`. Sites without the key, built with 0.15.0 and with this change, had the same bytes: five awesome lists, and the docs and wiki of this repository.
