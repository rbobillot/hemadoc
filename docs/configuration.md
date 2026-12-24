# Configure

hemadoc needs no configuration. To change something, add `hemadoc.toml` at the root of the repository. Every key is optional, and an unknown key is an error.

```toml
title = "Pump"
description = "Moves water without noise."
repository = "owner/pump"          # found by itself in most cases
include = ["docs/**", "README.md"] # only these files
exclude = ["docs/drafts/**"]       # never these

[theme]
palette = "violet"                 # see the themes page
```

In patterns, `*` stays inside a folder and `**` spans folders.

## Sidebar

By default the folders make the sidebar. To write it yourself:

```toml
[[navigation]]
title = "Guides"
pages = ["docs/install.md", "docs/use.md"]
```

An entry of `pages` can also be a table, to change how the page shows in the sidebar, or to make a subgroup:

```toml
unlisted = ["docs/old-guide.md"]   # on the site and in the search, in no sidebar

[[navigation]]
title = "Guides"
pages = [
  "docs/install.md",
  { page = "docs/use.md", label = "Use it", icon = "docs/assets/use.svg" },
  { group = "Adapters", pages = ["docs/a.md", { page = "docs/b.md", label = "B" }] },
]
```

- `label` replaces the title in the sidebar and in the previous and next links. The page keeps its title.
- `icon` is an image of the repository, checked like the theme's `logo`: tracked, and for an SVG, inert. The presets draw it at 18 by 18 pixels, so choose one that reads on light and on dark.
- `group` names a subgroup, in 200 bytes at most. A group can't hold another group.
- `unlisted` takes patterns like `include`, and stands above the first `[[navigation]]`, as every top-level key does. A page can't be both listed and unlisted. An unlisted page has no previous and next links.

## Landing page cards

```toml
[[feature]]
title = "Quiet"
text = "Less than 20 dB at full speed."
page = "docs/noise.md"
```

## Links between documents

A link to a document that is on the site opens its page. So does its full GitHub address on `main`, `master`, `HEAD`, or the tag or commit being built. Full addresses with another version or a line open GitHub, and so do links to other files.

A page name in double brackets, `[[Set up]]`, opens that page too: see [links by page name](knowledge-base.md#links-by-page-name).

## Source links

A snippet of three or more lines links to its source when the same lines are in exactly one place among the tracked files, Markdown aside. For a snippet you shortened, name the full code:

```toml
[[example]]
page = "README.md"          # where the snippet is
contains = "pump.start()"   # in the snippet, and in the linked lines
file = "src/main.rs"
from = "fn main() {"        # on exactly one line of the file
to = "} // main"            # the same, for the last line
```

The build fails when one of these no longer holds.

## Classes and data attributes

HTML written in Markdown loses `class` and `data-*`. To keep them:

```toml
[html]
keep = ["class", "data-*"]
```

`keep` takes `class`, a `data-` name in lower case such as `data-tour`, and a `data-` prefix that ends in `*`, such as `data-tour-*`. Nothing else: `style`, `id` rules and event handlers do not change. It takes 64 entries at most.

An article can't use the names that hemadoc [reserves for itself](content-json.md#reserved-names): they are left out, and the report says which.

## Theme

[Themes](themes.md) lists the presets and options.

## Page titles

A page takes its title from its first top-level heading (`#`). Front matter can replace the title and description:

```yaml
---
title: Install
description: Three ways to install Pump.
---
```
