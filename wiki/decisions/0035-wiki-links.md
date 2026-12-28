---
kind: decision
description: How a link without an extension finds a page, and when Home.md is the first page.
paths: [core/links.blood, core/site.blood]
checked: 4eb24bb
---

# 35. A link without `.md` names a page only when no file has its path

**Context.** [Issue 187](https://github.com/rbobillot/hemadoc/issues/187): GitHub wikis write `[text](Set-up)` and start at `Home.md`.

**Decision.**

- A tracked file or folder with the exact path wins, so no link that worked changes. A last part with an extension is a file, and so is nothing to look up.
- The lookup is the one of `[[page]]` ([decision 13](0013-page-name-links.md)): exactly one tracked document, published or not.
- A name alone is found in any folder. A path counts from the page, as in every Markdown link, where `[[a/b]]` counts from the root. `[x](/Set-up)` is the root only.
- A link that stays missing keeps its code and says why, with one path of at most 32 bytes: the report holds it once for each link.
- `Home.md` becomes `index.html` only when no tracked Markdown file at the root would: a README, `index.md`, `index.markdown`. One that is left out of the site still counts: its author has one. A symbolic link does not: the core is not given links.
- The root and `..` then lead to it, as to a README.

**Consequences.** A site that had `Home.md` and no README now has `index.html` instead of `Home.html`. The published Markdown keeps such links as written, as it keeps double brackets.

**Evidence.** `a link without an extension opens the one page with that name`, `hostile links without an extension lead nowhere new`, `Home.md at the root is the first page without a root README or index`, `scripts/test-cli`.
