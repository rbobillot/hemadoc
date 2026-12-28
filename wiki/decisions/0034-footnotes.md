---
kind: decision
description: How footnotes are drawn as GitHub does, without losing a word.
paths: [core/footnotes.blood, core/article.blood, theme/assets/site.css]
checked: ace9587
---

# 34. Footnotes are drawn by moving what was already written

**Context.** [Issue 186](https://github.com/rbobillot/hemadoc/issues/186). GitHub draws footnotes. `pkg/md` does not know them, and hemadoc left them as written. No words may be lost.

**Decision.**

- The page is written in one pass, so reference links work in notes. Only a definition with an indented block needs a parse before it, to know which lines to move left. A note is written where it stands and moved to the end once the page shows whether something mentions it.
- A definition is a line that starts with `[^name]:` in a paragraph at the top of the page, with the paragraphs and lists indented by four spaces that follow it.
- Ids are `hd:fn-N` and `hd:fnref-N-K`, from numbers only. An author cannot write an `hd:` id, and no name reaches an attribute.
- What cannot move stays as written: a note with a heading, a table, a code block or a block of HTML, or with a tag that would leave the page unbalanced.
- 1,000 notes and `MAX_MARKED` mentions a page, then one `page-limit` line.

**Not done.** Definitions in a quote or a list stay as written. So does a definition that nothing mentions, which GitHub drops. A paragraph that escapes a mention's bracket has no mention at all, as with `[[page]]`. Slots have no footnotes, since their ids would repeat on every page.
