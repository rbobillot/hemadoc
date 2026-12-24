---
kind: decision
description: How Obsidian comments are found and taken out, what an unclosed one does, and what still shows them.
paths: [core/comments.blood, core/article.blood, core/published.blood]
checked: 48b4c06
---

# 14. An Obsidian comment is taken out before anything reads the text

**Context.** [Issue 82](https://github.com/rbobillot/hemadoc/issues/82). Obsidian hides `%% … %%`, so authors take it for private. Its [help](https://help.obsidian.md/syntax) says that a comment which starts a line runs to the next `%%`, over blank lines and Markdown, that the others stay on their line, and that an unclosed one hides the rest of the note.

**Decision.**

- One function, `without_comments`, works on the source text, before the parser. The page, the search, `llms.txt`, the graph and the copy all come from its result, so none can forget a comment.
- It applies to every repository, with no option. A line that starts with `%%` outside code is rare elsewhere.
- In code `%%` is text. The parser says where blocks of code and HTML are. Inline code is paired here, inside one block, because the parser's inline events have no position. Backticks in a block of HTML protect nothing, as on the page.
- An unclosed comment that starts a line hides the rest, with a **warning**: showing what an author hid is worse than a page that visibly stops. Any other lone `%%` hides nothing, with an `info`.
- A comment can hold half a block of code, or uncover one. Then the rest is parsed again. After `MAX_REREAD` bytes the page ends there, with the same warning.
- The line ends of a comment stay on the page side, so the report counts lines right.

**Consequences.** The text is still in the repository and its history. A site of a public repository hides it from readers, not from anyone who looks.

**Evidence.** In `community-archive/obsidian-hub`, on 2026-12-24, pages with `%%` went from 3,889 of 3,894 to 8, all in code. The tests are in `core/comments_tests.blood`.
