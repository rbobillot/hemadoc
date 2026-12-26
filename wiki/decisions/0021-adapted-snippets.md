---
kind: decision
description: How a snippet that was changed on purpose links to its code, and why the link still needs a text on both sides.
paths: [core/config.blood, core/snippets.blood, core/site.blood, content/content.blood, theme/theme.blood]
checked: 0e19abe
---

# 21. An adapted snippet names a text for each side

**Context.** [Issue 90](https://github.com/rbobillot/hemadoc/issues/90). A mapping needed one text that both the snippet and the linked lines hold ([decision 3](0003-source-links.md)). A good example is often changed as well: renamed, or with a plain value where the code reads its settings. Such a snippet could not have a link.

**Decision.** `file_contains` on an `[[example]]` names the text that the linked lines must hold. `contains` then only has to be in one snippet of the page. Both are checked on every build, and a mapping that no longer holds stops it.

The key also marks the snippet as adapted: `source.adapted` in `content.json`, and "adapted" on the page of a preset, which no longer says "full example". `source.kind` stays `example`, and the field is false when it is missing, so the schema does not change.

**Not chosen.**

- `adapted = true`, as the issue proposed. The linked lines would then hang on `from` and `to` alone, and no text of the code between them could be checked. With the key it can.
- A third `kind`. A theme that knows two would refuse the document or show nothing.
- Proof that the two are alike, by a measure of likeness. It would guess.

**Consequences.** Whoever writes the mapping says that the code is where the snippet comes from. hemadoc checks the two texts, not that claim, and the tie is as good as the text: one that repeats `from` adds nothing. It is not refused, because for a single linked line `from` can be the right text. `code-changed` tells when the code changed after the page.

**Evidence.** `an adapted snippet is tied to its lines by a text of their own`, `an adapted snippet is linked and marked, and both sides are checked`, `a source from before adapted snippets decodes as one that is not`, and `scripts/test-cli` (the titles of the two links).
