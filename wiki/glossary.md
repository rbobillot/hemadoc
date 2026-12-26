---
kind: guide
description: The words of this project, with the one meaning each has here.
paths: [content/content.blood, core, app/repository.blood, theme/theme.blood]
checked: a938613
---

# Glossary

**Tools**

- **Blood**: the programming language hemadoc is written in. `blood` is its compiler, test runner and package manager; `blood guide` is its manual.
- **`md`, `git`, `syntax`, `toml`**: packages that ship with Blood, not with hemadoc. They read Markdown, git repositories, code to highlight and TOML.
- **Wasm island**: a small interactive part of a page that runs WebAssembly. An idea for later; none exists.

**Files and git**

- **Tracked**: a regular file in the git index. Staged counts, committed is not needed. Symbolic links and submodules are not tracked in this sense.
- **Pinned**: tied to one full commit or tag, so a link always shows the same lines.
- **Missing** (`Source.missing`): tracked, but not in the pinned revision. Its opposite in `Links` is **committed**.
- **Marker**: the file `.hemadoc` in every folder hemadoc made. Without it, a folder with files in it is never emptied.

**Pages**

- **Page**: one Markdown file and the HTML file it becomes. Its `id` is the output path without `.html`.
- **Article**: the inside of a page, `Article` in `core/article.blood`. The theme adds the frame.
- **Lifted title**: the first level-1 heading. It becomes `title` and leaves the HTML, but its anchor stays.
- **Raw HTML**: HTML an author wrote inside Markdown.
- **Anchor**: an id a link can lead to. **Slug**: the anchor made from a heading, as GitHub makes it. **Jump**: a link to an anchor, checked after all pages are read.
- **`hd:`**: the start of every id the theme writes for its own controls. Author ids that start with it are dropped.
- **Refused** (`Target.Refused`): the answer of `Links.resolve` for a link or image that must not be written. The text stays and the report gets a warning.
- **Home**: the page the landing page shows. **Hero**: the title and buttons on top of it. **Card**: a box below the hero, from `[[feature]]` or made from page descriptions.
- **Group**: one sidebar section, `[[navigation]]` in the configuration. A `group` entry inside it is a subgroup.

**Code blocks**

- **Fence**: a code block as the article finds it, before any link is known.
- **Snippet**: the same block in `content.json`, with highlighting and a link or a reason.
- **Placeholder**: the `<hd-snippet>` element that marks a snippet's place in the HTML.
- **Place**: a file and a range of lines. **Exact**: a place proven by equal lines. **Example**, or mapping: a place named by hand in `[[example]]`. **Adapted**: an example whose snippet was changed, not only shortened ([decision 21](decisions/0021-adapted-snippets.md)).

**Output**

- **Contract**: the shape of `content.json`. **Schema**: its version number.
- **Asset**: a repository file copied to the site unchanged.
- **Theme**: a program that draws `content.json`. **Preset**: a theme built into the binary, `grove` or `paper`; `none` means no theme. **Palette**: the colours of a preset. **Option**, or `Setting`: a key under `[theme]` other than `preset`.
- **Check**: one line of the [report](report.md).
- **Gate**: `scripts/gate`, see [gate.md](gate.md).

**Source** has five meanings. `Source` in the core is the service that reads the repository. `Page.source` is the path of the Markdown file. `Snippet.source` is the link to code. `Asset.source` is the repository path of a copied file. `wiki/sources/` holds raw material.
