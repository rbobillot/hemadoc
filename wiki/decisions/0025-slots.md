---
kind: decision
description: Why a project fills three named places of a preset with Markdown of its own, and how one rendering serves every page.
paths: [core/config.blood, core/site.blood, core/article.blood, core/raw_html.blood, content/content.blood, theme/theme.blood]
checked: 1c5ccdf
---

# 25. A project fills named places of a preset

**Context.** [Issue 114](https://github.com/rbobillot/hemadoc/issues/114). A project wants a banner or a footer line. Writing a whole theme for it is too much, and a theme that edits built pages depends on their markup.

**Decision.**

- `[slots]` names tracked `.md` files for three places: `banner`, `after` and `footer`. Any other key is an error.
- A slot file goes through the renderer of pages, so it has the same sanitiser, the same link rules and the same report. It is no page.
- It stands on every page. So headings and code blocks stop the build, `id` and `name` are left out, and the file is 10,000 bytes and its HTML 100,000 bytes at most.
- It is rendered once, for a page one folder deep in a folder that no file can have. Every address of the site in it then starts with `../`, and `content.json` holds `html` cut there, as a list. A page joins it with its own path to the root. No theme parses HTML.
- The field is left out when it is empty, and the presets add `theme/assets/slots.css`, with an article's rules for alerts, only when it is not. A site without slots is built as before.
- The frames are `hd-slot` classes, which an article can't write.

**Not chosen.**

- Raw HTML files. They need a second sanitiser, and Markdown already takes HTML.
- A rendering for each page. The cost grows with the site.
- More places than three. A new name is easy to add, and hard to take away.
- A mark in one string for the path to the root. An author could write the mark.

**Consequences.** A slot can't hold a heading, so it gets no anchor and no entry in any list. A custom theme has to join the pieces.

**Evidence.** The tests about slots in `core/site_tests.blood`, `scripts/test-cli` (the part on `[slots]`), `scripts/test-serve.mjs` and `scripts/test-site.mjs` (the parts on slots).
