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
- In code `%%` is text. Only the parser knows what is code, and its inline events have no position. So each `%%` gets a unique name, the text is parsed, and the names that turn up in code are left alone. A first version paired backticks itself: one in an attribute or a link destination then protected a comment, which leaked.
- `<code>` and `<pre>` protect only when nothing but text comes before the closing tag. Where tags cross, the page closes them earlier, and the comment showed.
- A line with nothing but comments goes whole. An empty line in its place would part a table or a block of HTML, or make code of the next line.
- An unclosed comment that starts a line hides the rest, with a **warning**: showing what an author hid is worse than a page that visibly stops. Any other `%%` that hides nothing gets an `info`, and so does `%%%%`, which looks like a fence.
- A comment ends at the next `%%`, in code or not, since a block of code can start inside the comment. An `info` names a comment that ends in code: its own end may be missing.
- A comment that holds half a block of code makes the parser read what follows wrongly. The text is then parsed again with one word in place of the comment. It is not cut at once: without it, an indented comment on the next line would become code and show.
- Taking all of them out can change what is code, so this repeats until nothing is left to take out. A page is read `MAX_READS` times at most, within `MIN_REREAD` and `MAX_REREAD` bytes. Then `%%` in code counts as a comment too, with an `info`: hiding too much is the safe side.
- `Uncommented.lines` maps each line that is left to its line in the source, so the report counts right.

**Consequences.** The text is still in the repository and its history. A site of a public repository hides it from readers, not from anyone who looks. Two `%%` on one line outside code hide what is between them in any repository, without a report line. The front matter `title` and `description` are not read for comments.

**Evidence.** In `community-archive/obsidian-hub`, on 2026-12-24, pages with `%%` went from 3,889 of 3,894 to 8, all in code. The tests are in `core/comments_tests.blood`.
