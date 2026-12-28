---
kind: guide
description: Where each code of the report comes from, every reason a snippet has no link, and the errors that stop a build.
paths: [core/site.blood, core/links.blood, core/article.blood, core/snippets.blood, app/main.blood, app/history.blood]
checked: a938613
---

# Build report

The report is `checks` in `content.json`. `hemadoc build` also prints it to stderr as `severity[code] page: message`. `hemadoc content` prints only the JSON. `hemadoc check` prints the report without building a site.

`--strict`, or `HEMADOC_STRICT=true`, fails the build when there is a **warning**. An `info` never fails a build.

## Codes

The list, with levels and meanings, is in [docs/check.md](../docs/check.md). What it does not say:

| Code | Raised in | Good to know |
|---|---|---|
| `link-missing`, `link-unsafe` | `Links.resolve` | A link to a file that is no page needs a known GitHub repository and the file in the pinned revision |
| `image-unsafe` | `Links.resolve`, from the list `block_unsafe_images` makes | Also for an SVG that could not be read |
| `anchor-missing` | `check_anchors` | Once per page and target |
| `comment-unclosed`, `comment-unmatched` | `render_article`, from `without_comments` | Once per page. `comment-unmatched` also says when a comment ends at a `%%` in code, and when the reading limit (`MAX_READS`) was reached, so that `%%` in code was taken for a comment |
| `attribute-reserved` | `render_article`, from `open_raw_tag` | Only with `html.keep`, and only for what it asks for. Also for the name of a plugin that is on, on another element than a `div`. Once per page, with 8 names at most |
| `link-removed` | `render_article`, from `unlink` | Once per page, with the line of the first code block that a raw `<a>` reached |
| `page-limit` | `render_article`, from `heading` and `fence` | Once per page for headings and once for code blocks, with the line of the first one past `MAX_MARKED`. An info, because nothing is lost from the page. An `[[example]]` for a page with too many code blocks fails the build, because nothing proves that only one block holds its text. Footnotes past `MAX_NOTES` or `MAX_MARKED` mentions give one more line, from `render_article` |
| `page-skipped` | `choose_pages` | Two files want the same output path, also when they differ only in case or in Unicode form (`folded` in `core/text.blood`), the path is unsafe, or a folder holds the `.hemadoc` marker |
| `generated-missing` | `read_page` | Only with a `[content]` overlay. A generated file that is there but refused is an error instead |
| `facts-invalid` | `build_docs`, from `parse_facts` in `core/facts.blood` | Only with `facts` in `plugins.awesome`. Once per page, with the number of values and the first, its address cut. A file that is missing or no JSON object is an error instead |
| `page-unlisted` | `navigation_of` | Only when `[[navigation]]` is written by hand, and never for a page that `unlisted` matches |
| `snippet-unlinked`, `snippet-unsourced`, `unsourced-unneeded` | `note_source` in `core/site.blood`, for the last two only with `require_source` ([decision 24](decisions/0024-required-sources.md)) | |
| `description-missing` | `build_site` | |
| `script-not-allowed` | `add_scripts`, `own_plugins`, `playground_files` | One per script and per plugin of the project, and one for the playground, without a page. An info, so `--strict` passes |
| `file-unsearched` | `link_snippets` | Over 1 MB, not UTF-8, or unreadable. A binary file (with a NUL byte) is skipped without a word |
| `path-missing` | `check_paths_in_text` | Only with `hemadoc check`. Often not a mistake, so it is a hint |
| `page-unmatched` | `Links.named`, `Links.embedded`, pushed in `build_site`; `check_anchors` for a heading | Only with `hemadoc check`: text in double brackets is often no link at all. Once per page and text |
| `page-unlinked`, `title-repeated` | `check_reach` | Only with `hemadoc check` |
| `code-changed`, `history-unchecked` | `check_history`, with `history_of` in `app/history.blood` | Only with `hemadoc check`. One `code-changed` per page. The limits are `MAX_COMMITS` and `MAX_TREE_BYTES` |

A refused link or image keeps its text on the page. Theme code raises no check, and `hemadoc check` does not call the theme, so it does not judge theme options.

To add a code: push a `Check` in `core/site.blood`, or return `Refused` from `Links.resolve`, which always becomes a warning. Then add it here and in `docs/check.md`. Codes are documented as stable names in `content/content.blood`, so do not rename one.

## Why did my snippet get no link?

Read `reason` on the snippet, or the `snippet-unlinked` line, which is `snippet-unsourced` where sources are required. The rule is [decision 3](decisions/0003-source-links.md).

| Reason says | Why | What to do |
|---|---|---|
| `shorter than 3 lines` | Blank lines do not count | Quote more, or map it with `[[example]]` |
| `no tracked file holds these lines` | No exact copy. One changed character is enough. Copies in Markdown and image files never count | Correct the snippet, or map it |
| `several places hold these lines` | Two or more copies, also inside one file | Quote more lines, or map it |
| `no GitHub repository and revision are known` | No `github.com` origin and no setting, or no commit yet | Pass `--repository owner/name`; commit |
| `differs from revision`, after the file's name | The file on disk is not byte for byte the committed one: an edit, a file staged but never committed, line endings that git converted on checkout, or a `--revision` older than the file | Commit, or check out without conversion. With an older `--revision`, committing does not help: check that revision out |

Matching ignores carriage returns, blank lines around the block, and an indentation that the whole block shares in the file. A file *committed* with CRLF therefore links.

## Errors that stop the build

They start with `hemadoc: ` and end with exit code 1. The old site stays, unless writing had begun (see [build.md](build.md)).

- A `[slots]` file that is not a tracked `.md` file, is over 10,000 bytes or not UTF-8, renders to more than 100,000 bytes of HTML, or holds a heading or a code block: `ConfigError`, with the line for the last two. What is only wrong in its text, such as a dead link, is a line of the report whose page is the file.
- An unknown key, a stale `[[example]]`, a navigation or feature page that is not on the site, a wrong `logo`, `css` or sidebar `icon`, a page both listed and unlisted: `ConfigError`, prefixed with the configuration file.
- A page that is tracked but missing on disk, over 4 MB or not UTF-8: `SourceError`. A bad page fails. A bad code file is only reported, unless an `[[example]]` names it: then the build fails.
- An overlay with over `MAX_OVERLAYS` entries, a tracked folder with no page, a generated folder that is missing or belongs to git or another repository: `ConfigError`. A generated file that is refused: `SourceError`.
- A damaged git object: `CheckoutError` or `SourceError`. It is never turned into "no link".
- A refused output folder or path: `OutputError`. See below.
- An unknown palette, preset or theme option: `ThemeError`.

## Why was my `--out` refused?

A relative `--out` starts at the current directory, not at `--root`. The reasons are in [decision 8](decisions/0008-output-folder.md).

| Message says | Why |
|---|---|
| `is not empty and was not made by hemadoc` | There are files, and no marker `.hemadoc` |
| `exists and is not a directory` | A file, or a symbolic link, even one to a folder |
| `holds a git repository` | `.git` is directly inside |
| `holds the repository` | It is the repository, its git folder, or a folder above either |
| `which this site is made from` | A page, a slot file, an image, the configuration or a linked code file is inside |

Choose another folder. Only the first can also be solved by emptying the folder yourself.
