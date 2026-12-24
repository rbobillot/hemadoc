---
kind: decision
description: Everything in a repository may be written by an attacker, and what follows from that.
paths: [core/raw_html.blood, core/links.blood, app]
checked: 7bd4d5f
---

# 4. Repository contents are hostile

**Context.** The action will run on pull requests from strangers, and the site shares an origin with other pages of the same account.

**Decision.**

- Only regular files in the git index are visible. Each part of a path is checked for a symbolic link at the moment it is read.
- Raw HTML goes through an allow-list of elements and attributes. URLs go through a list of schemes. Everything else is escaped.
- An SVG that could run script is not published.
- Output paths are checked, and a path is written once. A directory is emptied only when it carries the `.hemadoc` marker and holds no `.git`.
- Text from the repository loses its control characters before it reaches a terminal or CI log.

**Consequences.** Some legitimate HTML (iframes, inline styles) is dropped. A stylesheet named in the configuration can restyle or cover any page and load images from other hosts. That is accepted: it can't run script, and the pages hold no secret.

Later: [decision 7](0007-svg-doctype.md) on SVG and [decision 8](0008-output-folder.md) on the output folder, which also accepts an empty one and adds more refusals, and [decision 15](0015-generated-markdown.md), which lets a generated file stand in for a tracked page. All walls with their tests: [security.md](../security.md).
