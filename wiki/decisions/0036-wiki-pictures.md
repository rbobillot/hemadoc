---
kind: decision
description: How an embedded picture is found by name, and when a repository is read as a wiki.
paths: [core/links.blood, core/article.blood, core/site.blood]
checked: 9b86d00
---

# 36. Pictures go by name, and a wiki needs no configuration

**Context.** [Issue 187](https://github.com/rbobillot/hemadoc/issues/187): wikis and Obsidian write `![[pump.png|200]]`, and a GitHub wiki has no `hemadoc.toml` and no README.

**Decision.**

- `![[x]]` is a picture when `x` has an image extension and no tracked document has the name: a link to a page stays one.
- Exactly one tracked image must fit, by the rules of `[[page]]` ([decision 13](0013-page-name-links.md)), extension included. It then goes through the code of `![](…)`.
- After the bar, `W` or `WxH` from 1 to 10000 is a size, anything else the description.
- A refused image is reported once for each text on a page: its path can be far longer than the text.
- A wiki is a repository without `include` that starts at `Home.md` ([decision 35](0035-wiki-links.md)), has nothing under `docs/` or `doc/`, and tracks only Markdown and images, hidden files and `hemadoc.toml` aside. A symbolic link or a submodule counts as something else. So no code repository changes, and no notes beside code are published unasked.

**Consequences.** Inside a link a picture by name stays as written. The stylesheets set `height: auto`, so a height shows only where a theme lets it.

**Evidence.** The tests in `core/links_tests.blood` and `core/site_tests.blood` named for embeds and wikis, `scripts/test-cli`, `scripts/test-fuzz.mjs`.
