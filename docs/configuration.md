# Configure

hemadoc needs no configuration, also for a [GitHub wiki](knowledge-base.md#publish-a-github-wiki). To change something, add `hemadoc.toml` at the root of the repository. Every key is optional, and an unknown key is an error.

<div data-playground>

```toml
title = "Pump"
description = "Moves water without noise."
repository = "owner/pump"          # found by itself in most cases
include = ["docs/**", "README.md"] # only these files
exclude = ["docs/drafts/**"]       # never these

[theme]
palette = "violet"                 # see the themes page
```

</div>

On [the docs site](https://rbobillot.github.io/hemadoc/docs/configuration.html) you can edit this example: hemadoc itself, compiled to WebAssembly, checks it there. It is a [playground](plugins.md#playground), and your project can have one.

In patterns, `*` stays inside a folder and `**` spans folders.

## Sidebar

By default the folders make the sidebar. On a site of more than 300 pages, also with a sidebar you write yourself, each page lists only its own section, with one link for each of the others. It shows the first page and the first section, up to 50 on each side of the current one, and how many more there are. The search still finds every page.

To write the sidebar yourself:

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
- A page can be in two sections, but only once in each.
- `unlisted` takes patterns like `include`, and stands above the first `[[navigation]]`, as every top-level key does. A page can't be both listed and unlisted. An unlisted page has no previous and next links, and the start button of the landing page passes over it.

## Landing page cards

```toml
[[feature]]
title = "Quiet"
text = "Less than 20 dB at full speed."
page = "docs/noise.md"
```

## Banner, after the article, and footer

To put your own words around the articles of a preset, without a theme of your own, write them in Markdown and name the files:

```toml
[slots]
banner = "docs/parts/banner.md"   # under the header, on every page
after  = "docs/parts/after.md"    # after the article of every page
footer = "docs/parts/footer.md"   # in the footer, before hemadoc's own line, on every page
```

There are these three places, and each is optional. On the landing page, `after` comes after the README, so a site without one has no such place there.

A slot file is a tracked `.md` file of the repository, of 10,000 bytes at most, and its HTML may be 100,000 bytes at most. The second limit is there because a link reference used many times repeats its title each time. hemadoc reads the tracked file: a [generated one](#generated-markdown) of the same name is ignored. A slot file is cleaned like a page: the same HTML passes, `html.keep` included, and links and images are read from the file's own folder. A dead link is in the report, with the file in place of the page. It differs from a page in this:

- It is no page. It is not in the sidebar, the search, `llms.txt` or `graph.json`, also when `include` matches it, and a link to it opens GitHub.
- It holds no heading and no code block, in Markdown or in HTML: they would stand beside the article's own on every page. The build stops and names the line, or an earlier one inside a table and after a tag, a comment, a code span or a title that runs over several lines.
- `id` and `name` attributes are left out, so an id can't be on a page twice.
- A link to `#something` means the page that the reader is on.

An empty file, or one with only comments, changes nothing. A theme of your own finds the same text in [`content.json`](content-json.md#slots).

## Links between documents

A link to a document that is on the site opens its page. So does its full GitHub address on `main`, `master`, `HEAD`, or the tag or commit being built. Full addresses with another version or a line open GitHub, and so do links to other files.

A page name in double brackets, `[[Set up]]`, opens that page too: see [links by page name](knowledge-base.md#links-by-page-name).

## Footnotes

A footnote is drawn as on GitHub: `[^1]` becomes a raised number, and the notes stand at the end of the page, numbered by their first mention, each with a link back. A note can hold further paragraphs and lists, indented by four spaces, each after a blank line. It needs both sides: a mention without a `[^1]: …` line, or such a line that nothing mentions, stays on the page as written, as does a definition in a quote or a list, and a note that holds a heading, a table, a code block or a block of HTML, which stays whole. `\[^1]` turns off every mention in its paragraph. A note that only the title mentions is drawn without a link back. A page has 1,000 notes and 10,000 mentions at most.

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

If you also changed the code, for example to show a plain value where the real code reads its settings, add `file_contains`, a text of the linked lines. `contains` is then looked for in the snippet only:

```toml
[[example]]
page = "README.md"
contains = "pump.start(5)"             # in the snippet
file_contains = "pump.start(settings"  # in the linked lines
file = "src/main.rs"
from = "fn main() {"
to = "} // main"
```

The page then says "adapted", not "full example". Add the key whenever you changed the code, not only shortened it, even when both sides hold the same text. The check is as good as the text you choose: take the line the example is about, not the first or the last one.

The build fails when one of these no longer holds.

### Required sources

To hear of each snippet that no code backs:

```toml
[snippets]
require_source = true
ignore_languages = ["sh", "text"]   # these need no source; "text" is also a block without a language

[[unsourced]]                       # an exception, with its reason
page = "docs/design.md"
contains = "pump.later()"           # in one snippet of the page, or in copies of it
reason = "an idea, not built yet"
```

A snippet then gives the warning `snippet-unsourced` when no tracked file holds its lines, or several places do. The build goes on, unless you ask for [`--strict`](check.md), as you would in CI.

- Blocks of fewer than three lines are never looked for, so they need no source. Nor is code written as HTML, in `<pre>`.
- Markdown files, images, files over 1 MB and files that are not UTF-8 text are never searched. A snippet that only such a file holds needs an exception.
- An edit that is not committed yet costs the link, but is no warning.
- An exception that is no longer needed is a warning too, `unsourced-unneeded`. One that names no snippet, or several that differ, stops the build.
- `ignore_languages` takes 100 languages, and a reason 200 bytes, at most.

## Generated Markdown

A tool of your own can write a second version of your Markdown, for example with the output of each example added, into a folder that git ignores. Name that folder, and hemadoc reads the pages from it:

```toml
[content]
overlay = { "docs" = "build/docs" }  # docs/install.md is read from build/docs/install.md
```

- hemadoc never runs the tool. Run it before `build`, `check`, `content` or `preview`. A missing folder is an error.
- Only a file with the same path as a tracked Markdown page is read. Other files in the folder are not published.
- hemadoc can't tell what a tool wrote from any other file that git does not track. Whoever edits `hemadoc.toml` can publish an untracked Markdown file whose folder and name they know or guess, by naming its folder here and tracking a page of the same name. Read a change to `[content]` as you would a change to what is published.
- A page without a generated file keeps the tracked text, and the report says so with `generated-missing`. A generated file that is a symbolic link, too large or not UTF-8 stops the build.
- The page keeps its address, and "View source" opens the tracked file. Links in the generated text count from the tracked file's folder, so they must name tracked files. Line numbers in the report and in `graph.json` count in the text that was read.
- Both folders are inside the repository. The generated one can't be in the git folder, nor under a folder that has a `.git` of its own, such as another checkout.
- A tracked folder must hold a page of the site, or Markdown that `exclude` leaves out. Two tracked folders can't hold one another, and there are at most 100.

[Deploy](deploy.md#generated-markdown) shows a workflow.

## content.json

[`content.json`](content-json.md) holds all a theme needs. With the preset `grove` or `paper`, a build does not write it: no reader of the site needs it, and it is large. To publish it, for example for a theme that runs after `hemadoc build`, or for a program that reads it from the site:

```toml
[content]
publish = true
```

With `preset = "none"` it is always written. [`preview --theme`](preview.md#your-own-theme) gives it to your command in every case, and `hemadoc content` prints it.

## Classes and data attributes

HTML written in Markdown loses `class` and `data-*`. To keep them:

```toml
[html]
keep = ["class", "data-*"]
```

`keep` takes `class`, a `data-` name in lower case such as `data-tour`, and a `data-` prefix that ends in `*`, such as `data-tour-*`. Nothing else: `style`, `id` rules and event handlers do not change. It takes 64 entries at most.

An article can't use the names that hemadoc [reserves for itself](content-json.md#reserved-names): they are left out, and the report says which.

## Plugins

```toml
[plugins]
tabs = true
chart = true
mermaid = true
timeline = "docs/plugins/timeline"   # your own, from a folder
```

`tabs`, `chart` and `mermaid`, for tabs and bar charts from ordinary Markdown and [pictures of Mermaid blocks](plugins.md#diagrams), are built in and take `true` or `false`: see [plugins](plugins.md). `awesome` takes the page that holds a long list, such as `"README.md"`, as text, and adds [a search](plugins.md#awesome-lists) to it. It also takes a table, `{ page = "README.md", facts = "awesome.json" }`, to show [stars, dates and licences](plugins.md#stars-dates-and-licences) from a tracked JSON file. `playground` takes the folder that holds the `engine.js` of a [playground](plugins.md#playground), as text, and needs `--allow-scripts`. Any other key is the name of [a plugin of your own](plugins.md#your-own-plugin), and takes the folder that holds its `plugin.js`, as text. Such a plugin needs `--allow-scripts`. While a plugin is on, its `data-` name is its own: on a page it stays on a `div`, without `keep`, and on nothing else, whatever `keep` says. In a [slot](#banner-after-the-article-and-footer), `keep` works as without the plugin, and no built-in plugin acts there. A script of your own should look inside the article only.

## Theme

[Themes](themes.md) lists the presets and options, and says how to [add your own scripts](themes.md#add-your-own-scripts).

## Page titles

A page takes its title from its first top-level heading (`#`). Front matter can replace the title and description:

```yaml
---
title: Install
description: Three ways to install Pump.
---
```
