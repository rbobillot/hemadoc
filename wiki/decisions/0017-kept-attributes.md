---
kind: decision
description: Why raw HTML keeps class and data attributes only on request, and why the names of the site are reserved in the core.
paths: [core/raw_html.blood, core/config.blood, theme]
checked: 002a51a
---

# 17. Kept classes and data names never include the site's own

**Context.** [Issue 88](https://github.com/rbobillot/hemadoc/issues/88). Raw HTML lost `class` and `data-*`, which a project may need for its own stylesheet or theme. The configuration can come from a stranger ([decision 4](0004-untrusted-repositories.md)). The scripts of the presets find elements by class and data attribute, so an article could copy hidden text on a click, stop the script, or draw a code card with a source link that nothing proved.

**Decision.**

- `[html] keep` names what to keep: `class`, a `data-` name, or a `data-` prefix with `*`. Anything else is an error, and so are more than 64 entries: 20,000 of them made one page take two minutes. Without it the output is as before.
- The core leaves out the reserved names, whatever `keep` says: the `data-` names the built-in themes read, the classes their scripts name or their stylesheets style outside another of these, and the prefixes `hd-`, `data-hd-`, `tok-` and `alert-`. They are listed in [content-json.md](../../docs/content-json.md#reserved-names).
- A class styled only below a reserved one, such as `more` in `.sidebar .more`, is the author's: an article can't write what the rule needs. The elements around the article (`article`, `wrap`, `overview`, `layout`, `no-outline`) keep nothing away from it. `close` is free although a script names it, since only the search dialog listens for it.
- A page says which names it lost, as `attribute-reserved`.
- The list is the same with every theme, so `content.json` does not depend on the preset.
- The core writes back only the class names it judged, one space apart, and writes a single `class`: on a raw `h1` the author's names follow `hd-h1`.

**Not chosen.**

- Scripts that ignore the article. It would not stop the stylesheet from drawing an author's element as part of the site, each custom theme would have to do the same, and the assets would change for sites that keep nothing.
- A prefix that authors must use. A project's classes usually exist already.

**Consequences.** The core knows the names of the built-in themes, without importing them. `scripts/test-site.mjs` derives the list from a built site and fails when the core's differs, either way. Common words such as `code` or `search` are lost to authors. A later version may reserve more. What stays possible: [security.md](../security.md#accepted).
