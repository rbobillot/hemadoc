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

## Generated Markdown

This needs a version of hemadoc after 0.5.0.

A tool of your own can write a second version of your Markdown, for example with the output of each example added, into a folder that git ignores. Name that folder, and hemadoc reads the pages from it:

```toml
[content]
overlay = { "docs" = "build/docs" }  # docs/install.md is read from build/docs/install.md
```

- hemadoc never runs the tool. Run it before `build`, `check`, `content` or `serve`. A missing folder is an error.
- Only a file with the same path as a tracked Markdown page is read. Other files in the folder are not published.
- hemadoc can't tell what a tool wrote from any other file that git does not track. Whoever edits `hemadoc.toml` can publish an untracked Markdown file whose folder and name they know or guess, by naming its folder here and tracking a page of the same name. Read a change to `[content]` as you would a change to what is published.
- A page without a generated file keeps the tracked text, and the report says so with `generated-missing`. A generated file that is a symbolic link, too large or not UTF-8 stops the build.
- The page keeps its address, and "View source" opens the tracked file. Links in the generated text count from the tracked file's folder, so they must name tracked files. Line numbers in the report and in `graph.json` count in the text that was read.
- Both folders are inside the repository. The generated one can't be in the git folder, nor under a folder that has a `.git` of its own, such as another checkout.
- A tracked folder must hold a page of the site, or Markdown that `exclude` leaves out. Two tracked folders can't hold one another, and there are at most 100.

[Deploy](deploy.md#generated-markdown) shows a workflow.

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
