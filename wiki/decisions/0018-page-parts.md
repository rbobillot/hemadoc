---
kind: decision
description: Why the pieces of an article are given to themes as a list beside its HTML, and not as offsets into it.
paths: [content/content.blood, core/article.blood, docs/content-json.md]
checked: 6695e3e
---

# 18. An article also comes as a list of parts

**Context.** [Issue 89](https://github.com/rbobillot/hemadoc/issues/89). An article reached a theme as one HTML string. A theme that wraps sections or indexes a page by section had to take that HTML apart. The issue proposed offsets into `html`.

**Decision.** `page.parts` lists the article in order, and the `html` of the parts joined is `page.html`. The fields are in [content-json.md](../../docs/content-json.md#parts). `schema` stays 1.

- **A list, not offsets.** Offsets would count bytes, and JavaScript strings count UTF-16 units, so each theme would have to convert. A list of strings means the same in every language.
- **Always written.** An option would give two kinds of `content.json`, and a theme could not count on the field. The price is that the article is written twice: measured in [performance.md](../performance.md#page-parts).
- **No tokens.** Highlighting stays the `tok-` HTML of each snippet. Token data would add much to the file and no example theme needs it.
- `kind` is text, not an enum: a derived decoder refuses a value it does not know, so a new kind would break old themes.
- The writer records where each part starts while it writes. The output is never parsed to find them.
- `inner` adds the end tags that the heading's own HTML places after its anchor, so that `page.html` did not change.

- **A fold is two parts**, `fold` and `fold-end`, not one part with parts inside: the list stays flat, and joining it still gives the page.
- A fold is cut only when nothing but block containers is open around it. The writer counts the other open elements, and `parts_of` drops the two cuts if there were any. It decides at the end, because a link taken back at a later code block was never around the fold.
- A summary goes into its `fold` only when no part starts inside it, so that every heading and code block keeps its own part.

**Consequences.** A new kind of part needs a cut in `core/article.blood`, and must be drawable by its `html`. A cut may only fall between two tags, or a link taken back at a code block would be cut in two. Tests: `a page comes as parts in reading order` and the tests about folds in `core/article_tests.blood`, and the invariants in `scripts/test-fuzz.mjs`.
