---
kind: decision
description: Pages carry sanitised HTML with a placeholder per code block, so a theme needs no Markdown parser.
paths: [content/content.blood, docs/content-json.md]
checked: 7bd4d5f
---

# 2. `content.json` carries safe HTML with snippet placeholders

**Context.** A theme may be written in Blood, or in JavaScript with any framework. It should not need a Markdown parser, and it must be able to draw code blocks its own way.

**Decision.** Each page holds sanitised HTML. A code block appears as `<hd-snippet data-id="s1"><pre><code>...</code></pre></hd-snippet>`, and `snippets` holds its language, raw code, highlighted HTML and source link. The first level-1 heading becomes `title` and leaves the HTML. `schema` is one number, raised when a change would break a theme. Unknown fields may appear at any time.

**Consequences.** A theme that replaces no placeholder still shows its code. Sanitising happens once, in the core, whatever the theme.

In practice: [modules/content.md](../modules/content.md).
