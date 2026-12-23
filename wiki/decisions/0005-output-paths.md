---
kind: decision
description: Where a Markdown file lands on the site, and who wins when two want one place.
paths: [core/site.blood]
checked: 7bd4d5f
---

# 5. Pages keep their repository paths

**Decision.** `docs/a.md` becomes `docs/a.html`. `README.md` and `index.md` become `index.html` in their folder. When a folder has both, the README wins and the build reports the other.

**Consequences.** Relative links between documents keep working by changing only the extension, and the site works from any sub-path and from `file://`.

In practice: `output_path` and `choose_pages`, in [modules/core.md](../modules/core.md#site).
