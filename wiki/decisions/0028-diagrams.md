---
kind: decision
description: Why Mermaid blocks are drawn by the core during the build, what the pictures may hold, and their limits.
paths: [core/diagrams.blood, core/site.blood, content/content.blood, theme/theme.blood, theme/assets/plugin-mermaid.css]
checked: a220134
---

# 28. Mermaid blocks are drawn during the build

**Context.** [Issue 144](https://github.com/rbobillot/hemadoc/issues/144). GitHub draws a `mermaid` block, and the site showed its source. Blood has a package, `pkg/mermaid`, that lays out flowcharts, sequence, state and class diagrams and pies, without a browser or a capability.

**Decision.**

- `plugins.mermaid = true` draws them. It is a plugin in the configuration and in `Page.plugins`, but no `div` asks for it, and it has a stylesheet and no script.
- The core draws, since a theme may not import it. `Snippet.svg` is optional and absent without a picture, so schema 1 stays and a theme that does not know it shows the code.
- The preset shows the picture, and the code card closed under it: to read, to copy, and as the text of the picture.
- On paper and with forced colours the picture takes the light colours and paints its own ground: a browser prints no background, and the forced one may be dark.
- One SVG serves light and dark. It is drawn with one odd colour for each role, which `plugin-mermaid.css` replaces by attribute. A picture that holds another colour has colours of its author's, keeps them all and gets a light plate, or its text could vanish.
- The core keeps a picture only if every element and attribute is on its list, so that a change in the package can't reach a page unnoticed.
- What can't be drawn stays code, with an info line `diagram-undrawn`. No warning: the package knows a part of Mermaid only.
- Limits: the default ones of the package, 200,000 bytes for one picture and 2,000,000 for a page, about 70 usual diagrams. A picture that is too large counts for the page too, so the work on a page is bounded.
- A drawn diagram needs no source link. One that `[[example]]` maps still says why it has none.

**Not chosen.**

- Mermaid's own script. It is large, needs a script on the page and draws only where JavaScript runs.
- Two pictures, one for each mode. Twice the bytes.
- A browser during the build. Nothing to install is the point.
- Telling an author's colours from the parsed diagram. Each kind keeps them differently; the output says it once.

**Consequences.** The binary grew by about 0.76 MB. The package estimates the width of text, so Chinese, Japanese and very wide text spills out of its box. The docs say so, and [Blood issues](../blood-issues.md) has the case. A site of very many pages that are full of diagrams is not bounded as a whole.

**Evidence.** `core/diagrams_tests.blood`, the tests about diagrams in `core/site_tests.blood` and `scripts/test-site.mjs`, and the pictures of `scripts/test-fuzz.mjs`.
