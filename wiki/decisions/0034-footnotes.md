---
kind: decision
description: How footnotes are drawn as GitHub does, without losing a word.
paths: [core/footnotes.blood, core/article.blood, theme/assets/site.css]
checked: ace9587
---

# 34. Footnotes are drawn by moving what was already written

**Context.** [Issue 186](https://github.com/rbobillot/hemadoc/issues/186). GitHub draws footnotes. `pkg/md` does not know them, and hemadoc left them as written. No words may be lost.

**Decision.**

- A page that has a definition line and `[^` elsewhere is parsed once before it is written, with its inlines: for the definitions, and for the names mentioned where the writer reads them. Guessing from the raw text took mentions in code for real ones. The indented block of a used note is read apart: until it moves left it is code.
- The page is then written in one pass, so reference links work in notes. A note is written where it stands and moved to the end. One that only an unused note mentions stays.
- A definition is a line that starts with `[^name]:` in a paragraph at the top of the page, with the paragraphs and lists indented by four spaces that follow it.
- Ids are `hd:fn-N` and `hd:fnref-N-K`, from numbers only. An author cannot write an `hd:` id, and no name reaches an attribute.
- What cannot move stays as written, whole: a note with a heading, a table, a code block, a block of HTML or a link definition among its indented blocks, or with a tag that would leave the page unbalanced.
- The title stays clean, and the notes it mentions get the first numbers, with no link back to it.
- 1,000 notes and `MAX_MARKED` mentions a page, then one `page-limit` line.

**Not done.** Definitions in a quote or a list stay as written. So does a definition that nothing mentions, which GitHub drops. A paragraph that escapes a mention's bracket has no mention at all, as with `[[page]]`. A definition whose bracket the author escapes still defines a note when its name is mentioned: `keep_footnotes` writes the same escape. Slots have no footnotes, since their ids would repeat on every page.
