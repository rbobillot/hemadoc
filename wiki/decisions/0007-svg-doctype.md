---
kind: decision
description: An SVG with any DOCTYPE line is not published, even one that looks harmless.
paths: [core/links.blood, core/links_tests.blood]
checked: 7bd4d5f
---

# 7. No exception for SVG files with a DOCTYPE

**Context.** Script in an SVG runs when a visitor opens the file itself, on the site's origin. A DOCTYPE can declare entities and attributes that hide script from a scan. Graphviz and Inkscape write a standard DOCTYPE in every file, so for a while an exception let that line through.

**Decision.** `is_safe_svg` in `core/links.blood` refuses any DOCTYPE. Review broke the exception twice: written as a pattern it let script in; written as an exact match it still changed how browsers read unknown entities, so `java&z;script:` became a working URL.

**Consequences.** Images from those tools are left out with the warning `image-unsafe`. Deleting the DOCTYPE line fixes the file. Do not bring the exception back. The idea that remains is to publish a cleaned copy ([backlog.md](../backlog.md)).

**Evidence.** Pull request [5](https://github.com/rbobillot/hemadoc/pull/5), [lessons.md](../lessons.md), and the comments in the test `only inert SVG is published`. It narrows [decision 4](0004-untrusted-repositories.md). [Issue 20](https://github.com/rbobillot/hemadoc/issues/20) asks a maintainer to confirm.

**Correction, 2026-12-23.** Two statements above are not supported.

- Nothing in this repository shows which tools write a DOCTYPE. Neither Graphviz nor Inkscape was run.
- Deleting the line is not always enough. `is_safe_svg` also refuses `&#`, so a title such as `a&#45;&gt;b`, the form reported for an edge in a Graphviz graph, still gives `image-unsafe`. Write such characters directly.

The decision stands.
