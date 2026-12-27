---
kind: decision
description: Why tabs and charts are built in, how an article asks for one, and what keeps a site without them as it was.
paths: [core/config.blood, core/raw_html.blood, core/article.blood, core/site.blood, content/content.blood, theme/theme.blood, theme/assets]
checked: 04f8eca
---

# 26. Tabs and charts are built in, and asked for by name

**Context.** [Issue 144](https://github.com/rbobillot/hemadoc/issues/144). A project that wants tabs had to write a script, keep an attribute and allow scripts for every build ([decision 19](0019-own-scripts.md)). The same few components come up again and again.

**Decision.**

- `[plugins]` turns on a plugin by name: `tabs`, `chart`. Another name, or a value other than true and false, is an error.
- Their files are part of hemadoc, so they need no `--allow-scripts`. That switch is for code of the repository.
- An article asks with `<div data-tabs>` or `<div data-chart>` around ordinary Markdown. There is no new syntax, so GitHub and a reader without JavaScript see plain sections and tables.
- While a plugin is on, its one name is its own. It passes on an element written as `div`, without a value, and `html.keep` is not needed. Anywhere else in a page it is left out, whatever `html.keep` says: a kept `<center data-tabs>` would turn into tabs only where another box had loaded the script. In a slot `html.keep` works as without the plugin, and no plugin acts.
- The core records which plugins a page uses, in `Page.plugins`. The field is absent when there are none. A theme reads only that.
- A preset loads `plugin-NAME.js` and `plugin-NAME.css` on the pages that use them, and writes them only when some page does. A site without `[plugins]` has the bytes it had.
- A script finds its boxes in the article only, writes text with `textContent`, and changes the page only when the box has the shape it knows.
- Closed tabs are `hidden="until-found"`, so a browser that knows it can search them. A link, the outline and the search open every tab and fold around their target. On paper all are shown. A closed tab takes no focus and is not told to a screen reader.
- A link to a tab goes to the start of its row, so the open tab is in view when the row takes several lines.
- A reload opens the tab of the address and keeps the reader's place. If the reader had chosen another tab since, it is closed again: the address is all that is remembered.
- On the way back to an address with a heading in it, Chromium goes to the heading and not to the reader's place. It does so on a page without tabs too (tried in version 159), so nothing is done about it. Firefox keeps the place.
- An empty anchor right before a heading of the box moves into it, because it means that heading, and would else be in the tab before.

**Not chosen.**

- Tabs from new Markdown, such as `=== "Linux"`. On GitHub it is noise.
- Reserving `data-tabs` and `data-chart`. A project that keeps such a name for its own script, as `examples/chart` does, would lose it. With the plugin off the name does nothing, so nothing is posed as.
- All plugins in `site.js`. Every page would carry them.
- Tabs without JavaScript, from radio buttons or `<details>`. A link to a heading in a closed one, the keys and the print would each need a script or be wrong.

**Consequences.** A custom theme brings its own script for these names. A project that turns on `chart` and also keeps `data-chart` for its own script gets two scripts on one table. `[plugins]` can later take a table of options for a name, and a name can later come from the project: neither is built. Until a project can add its own, the comparison in the README has "–" at plugins.

**Evidence.** The tests about plugins in `core/config_tests.blood`, `core/article_tests.blood`, `core/site_tests.blood` and `content/content_tests.blood`, and the parts on plugins in `scripts/test-cli` and `scripts/test-site.mjs`. A build with the binary of before and of after gave the same bytes in 24 configurations without `[plugins]`.
