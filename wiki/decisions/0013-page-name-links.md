---
kind: decision
description: How a page name in double brackets finds its page, when it opens nothing, and the trials that led to it.
paths: [core/links.blood, core/article.blood, core/site.blood]
checked: a2dc40b
---

# 13. A page name opens a page only when it can mean one

**Context.** [Issue 44](https://github.com/rbobillot/hemadoc/issues/44) asks to use the knowledge base a repository already has, and to read `[[page]]` only if trials show the need. With every note included, on 2026-12-24:

| Public repository | Kind | Pages | Nobody linked to, before | After |
|---|---|---|---|---|
| `community-archive/obsidian-hub`, without its folder of people | Obsidian vault | 3,894 | 3,893 | 20 |
| `microsoft/TypeScript.wiki` | GitHub wiki | 81 | 79 | 53 |
| `gollum/gollum.wiki` | GitHub wiki | 32 | 31 | 21 |
| `coleam00/cole-medin-knowledge-base` | Kept by agents, Markdown links only | 901 | 8 | 8 |

The brackets showed as text and the report said nothing.

**Decision.**

- A name is a file name without `.md`, or a whole path from the root. `name_key` makes case, Unicode form, and space or dash equal. Titles and aliases do not count: they change without the file.
- It must fit exactly one **tracked** document, published or not. Among published pages only, a link to an excluded note opened another page with its name.
- Obsidian writes `[[page|text]]`, GitHub wikis `[[text|page]]`. Both are read. When the two sides name different pages there is no link, unless the left one is a path.
- A name that opens nothing stays as written, and is an `info` of `hemadoc check` only. `[[1, 2]]` and `[[ -f x ]]` are not links, and a new warning would turn `--strict` red in repositories that never meant one.
- An embedded note is a link. Copying its content in would need limits on depth and size.

**Consequences.** In the vault, 45 names open nothing because both sides of `|` name a page, though Obsidian's order was meant each time we looked. A private note can take a link away from a public one with its name; the report names both.

**Evidence.** `a name opens a page only when it belongs to exactly one`, `a name shared with a document that is not published opens nothing`, `hostile names in double brackets open nothing`.
