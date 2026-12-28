---
kind: decision
description: A link finds its heading in any case, and a page whose name has an extension in it.
paths: [core/site.blood, core/links.blood, core/article.blood]
checked: 46105f4
---

# 37. A link finds what GitHub finds

**Context.** [Issue 193](https://github.com/rbobillot/hemadoc/issues/193): eight real wikis were built with 0.18.0. gollum's links `#HTML-Elements` went nowhere, because GitHub finds a heading in any case and a browser does not. Its page `Sample-config.rb.md` was not found, because [decision 35](0035-wiki-links.md) took `Sample-config.rb` for a file.

**Decision.**

- An anchor that its page does not have opens the one id that differs only in case. An exact id wins. When several ids fit, the link stays as written and `anchor-missing` says so.
- The link gets the real id, so it works without a script and in every theme. An id is never changed.
- `[[page#Heading]]` follows the same rule, for an id that an author wrote with capitals.
- A page is written before the headings of other pages are known. So the pages that hold such a link are rendered a second time. Without one, nothing is folded and nothing is rendered twice.
- A path with an extension names a page too, when no file has that path: `config.rb` opens `config.rb.md`. Not one that ends in `.md`: that is a document at a path, and its absence is a mistake to report. This replaces the second sentence of decision 35.
- When no such page exists either, the message is the short one, as for any missing file.

**Not done.** A link with a text fragment (`#Name:~:text=x`) keeps its case. The new address is percent-encoded, so a slot with hundreds of long links in accented capitals can pass the limit of a slot, and the build says so. The published Markdown keeps every link as written.

**Evidence.** `only the case may differ, and a page's name is no part of the anchor`, `many links to one anchor in another case cost no more than others`, `a link finds its heading in another case, as on GitHub`, `an exact id wins over another case, and two ids in other cases match neither`, `a slot finds a heading in another case, and the report says all else once`, `a link can name a page whose name has an extension in it`.
