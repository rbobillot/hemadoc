# Use a knowledge base you already have

A `wiki/` folder, an Obsidian vault or notes kept by agents can be part of the site, or stay out of it. You choose with one line of `hemadoc.toml`. hemadoc writes no notes of its own.

## Publish it or keep it private

Without configuration, the pages are the READMEs, the Markdown in `docs/`, and `CONTRIBUTING.md`, `CHANGELOG.md` and `index.md` at the root. Other notes are left out, but a README inside their folder is a page, and so are notes kept in `docs/`. A repository that is a [wiki](#publish-a-github-wiki) is read whole.

To publish the notes, name them. `include` replaces the default pages, so list all you want:

```toml
include = ["README.md", "docs/**", "wiki/**"]
```

For a repository that is nothing but notes, use `include = ["**/*.md"]`.

To keep them private:

```toml
exclude = ["wiki/**"]
```

That keeps them off the site. Anyone who can read the repository can still read them there.

## Before you publish notes

Notes often hold what was meant for their authors only. Look for:

- **Names of private notes.** A link such as `[[Salary review]]` shows its text, even when that note is excluded.
- **Templates, drafts and copies of sources.** Add their folders to `exclude`.

Front matter, HTML comments and [Obsidian comments](#obsidian-comments) are not published. They are still in the repository: anyone who can read it can read them.

## Obsidian comments

Text between two `%%` is left out of the page, the search, the Markdown copy of the page and `llms.txt`, in every repository:

- `%% like this %%` in the middle of a line must end on that line.
- When `%%` starts a line, the comment runs to the next `%%`, over blank lines, headings and lists. In a list item or a quote it must end before the next blank line.

Two `%%` on one line hide what is between them even when you meant percent signs, as in `50%% of a and 60%% of b`. To show them, use inline code or a backslash before each sign: `\%\%`.

In code, `%%` stays. That is a block of code, inline code, or `<code>` and `<pre>` with nothing but text up to the closing tag: with another tag inside, `%%` counts as a comment there.

The `title` and `description` in front matter are published as written, with any `%%` in them.

A `%%` that is not closed is always reported:

- At the start of a line it hides the rest of the page, as in Obsidian, with the warning `comment-unclosed`.
- Anywhere else it hides nothing, and `comment-unmatched` names the first line that has one. So does a line of `%%%%`, which is an empty comment and not a fence.

A comment ends at the next `%%`, even one in code. So a comment you forgot to close can end in a later block of code. `comment-unmatched` names the line where such a comment starts.

In a page with a great many comments that hold code, `%%` in code can count as a comment too. `comment-unmatched` says so.

## Links by page name

A page name in double brackets opens the page:

| Written | Opens |
|---|---|
| `[[Set up]]` | The page whose file is `Set up.md` or `set-up.md`, in any folder |
| `[[guides/Set up]]`, `[[/README]]` | The page at that path, from the root of the repository |
| `[[Set up#First run]]` | The heading, by its text or its anchor |
| `[[Set up\|how to start]]`, `[[how to start\|Set up]]` | The same page, with a text of your own. Obsidian writes the first form, GitHub wikis the second |

GitHub makes a dash of every space, so an image, a comment or a second space in a heading adds one: `## ![](logo.png) First run` has the anchor `-first-run`. At a line break it joins the words. Name such a heading by its anchor. `hemadoc check` reports a name that finds no heading.

Only the file name or the path counts, not the title in the page. Upper and lower case are the same, and so are a space and a dash.

A name opens a page only when exactly one document of the repository has it, published or not. Otherwise the brackets stay on the page as you wrote them, and `hemadoc check` says why, with `page-unmatched`. Write the path, or a normal Markdown link, to settle it.

Because both orders are read, `[[Old page|Set up]]` opens `Set up` when no document is called `Old page`. A left side that holds `/` or `#` is always taken for the page, never for the text.

In code, brackets are always left alone. To keep them as text elsewhere, use inline code or escape one, as in `\[[Set up]]`: then no name in that paragraph is a link.

## Links as a GitHub wiki writes them

A GitHub wiki also links a page without the `.md`, as in `[the set-up](Set-up)` or `[part](Set-up#two)`. So does `<a href="Set-up">`. When no tracked file or folder has that exact path, hemadoc looks for the page by name:

| Written | Opens |
|---|---|
| `[text](Set-up)` | The page whose name `[[Set-up]]` would open, in any folder |
| `[text](guides/Set-up)` | The page at that path, counted from the page that links, as any Markdown link |

As with double brackets, only exactly one document opens. With none or several, the link is left out and `link-missing` says why. A name can hold an extension: `[text](config.rb)` opens the page `config.rb.md` when there is no file `config.rb`. A path that ends in `/` or `.md`, or that an image uses, is never looked up. The published Markdown keeps the link as written.

A `Home.md` at the root that is a page is the first page of the site, built as `index.html`, when no tracked file at the root would be `index.html`: a README, `index.md` or `index.markdown`, on the site or not. A link to `/` then opens `Home.md`. A symbolic link does not count. When there are both a README and an `index.md`, the README wins and the other is reported as `page-skipped`.

## Pictures by name

`![[picture.png]]` shows the tracked image with that file name, in any folder, or at that path from the root, as in `![[art/picture.png]]`. Case, spaces and dashes count as for pages.

| Written | Shows |
|---|---|
| `![[pump.png]]` | The picture, with `pump` as its `alt` text |
| `![[pump.png\|200]]`, `![[pump.png\|200x100]]` | The same, with that `width`, and that `height`, each from 1 to 10000. The presets keep the picture's proportions, so the width decides |
| `![[pump.png\|The pump]]` | The same, with your text as `alt` |

From there it is an image like `![](pump.png)`: the same size limit, and an SVG that could run script is refused, with `image-unsafe`. With no image of that name, or several, the text stays as written and `hemadoc check` says why, with `page-unmatched`. In code, inside a link and in a paragraph with an escaped bracket it stays too. The published Markdown keeps it as written.

## Publish a GitHub wiki

A GitHub wiki is a repository of its own, whose address ends in `.wiki.git`. Clone it and build there:

```sh
git clone https://github.com/OWNER/NAME.wiki.git
cd NAME.wiki
hemadoc build --out ../site
```

No configuration is needed. Without `include`, a repository is read as a wiki when `Home.md` is its first page, nothing is under `docs/` or `doc/`, and it holds only Markdown and images, hidden files and `hemadoc.toml` aside. Then every Markdown file is a page except `_Sidebar`, `_Footer` and `_Header`, in any folder, and what is in a hidden folder. `exclude` still applies. Anything else, such as a script, a PDF, a symbolic link or a submodule, means that the notes beside it may not be for the site: then name them in `include`.

## What does not carry over

- `![[Set up]]` is a link to that page. Its content is not copied in.
- `[[#First run]]`, a heading of the same page, stays as written. Use `[First run](#first-run)`.
- Obsidian leaves some signs out of a heading it links to: for `Setup & start` it writes `#Setup start`. Such a link opens the page, not the heading, and is reported.
- A link to a marked paragraph, `[[Set up#^a1b2]]`, opens the top of the page.
- Aliases, tags, `==highlights==`, Obsidian's own callouts, Dataview and Canvas have no effect or show as text.
- `obsidian://` links are refused, with `link-unsafe`.
- A site has 5,000 pages at most, and a page 4,000,000 bytes of Markdown. Above either, the build stops and says so.

## Check the result

```sh
hemadoc check
```

It lists the names that open nothing, the headings that are gone and the pages nobody links to. Notes that stay private can be [checked too](check.md#folders-outside-the-site), and [agents can keep them](agents.md#a-knowledge-base-that-agents-keep).
