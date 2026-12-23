# 4. Repository contents are hostile

**Context.** The action will run on pull requests from strangers, and the site shares an origin with other pages of the same account.

**Decision.**

- Only regular files in the git index are visible. Each part of a path is checked for a symbolic link at the moment it is read.
- Raw HTML goes through an allow-list of elements and attributes. URLs go through a list of schemes. Everything else is escaped.
- An SVG that could run script is not published.
- Output paths are checked, and a path is written once. A directory is emptied only when it carries the `.hemadoc` marker and holds no `.git`.
- Text from the repository loses its control characters before it reaches a terminal or CI log.

**Consequences.** Some legitimate HTML (iframes, inline styles) is dropped. A stylesheet named in the configuration can restyle or cover any page and load images from other hosts. That is accepted: it can't run script, and the pages hold no secret.
