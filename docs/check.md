# Check

`hemadoc check` tells you what is wrong or missing in a repository's docs, without writing a site.

[Get started](../README.md#get-started) says how to run it.

```sh
hemadoc check            # report only, writes nothing
hemadoc check --strict   # fails when there is a warning
```

It reads the repository the way a build does, and reports what the files can prove. It can't tell whether a sentence is true, and it does not try web addresses. Use it to find the pages that need a person's look.

| Code | Level | Meaning |
|---|---|---|
| `link-missing` | warning | A link or image leads to nothing in the repository or the pinned revision, or no GitHub repository is known for it |
| `link-unsafe` | warning | An address of a kind that is not allowed, such as `javascript:`, an `http:` or `https:` one without `//` after it, or a file that is not a supported image |
| `image-unsafe` | warning | An SVG that could run script |
| `anchor-missing` | warning | The page exists, the heading does not. A heading that differs only in case is found, unless several do |
| `page-skipped` | warning | A document can't become a page, or a folder marked as a built site is not read |
| `generated-missing` | warning | [The folder of generated Markdown](configuration.md#generated-markdown) lacks a page's file, so the page holds the tracked text |
| `facts-invalid` | warning | A value in the file of [`facts`](plugins.md#stars-dates-and-licences) is wrong and is left out. The message says how many and names the first |
| `page-unlisted` | warning | A page is in no `[[navigation]]` section, and `unlisted` does not match it |
| `comment-unclosed` | warning | [An Obsidian comment](knowledge-base.md#obsidian-comments) has no end, so the rest of the page is left out |
| `comment-unmatched` | info | A `%%` hides nothing, so what follows it is on the page. Or a comment ends at a `%%` in code, so its end may be missing. Or too many comments on the page hold code, and `%%` in its code counts as a comment too |
| `attribute-reserved` | info | A class or `data-` name that `html.keep` asks for is one hemadoc [reserves](content-json.md#reserved-names), or the name of a [plugin](plugins.md) that is on, on another element than a `div`. It was left out |
| `link-removed` | info | An `<a>` in HTML is still open at a code block, so it is no link: a code card holds only the source link that hemadoc checked |
| `page-limit` | info | A page has more than 10,000 headings, or more than 10,000 code blocks. All of them are on the page. From the line it names on, headings have no anchor and are missing from the contents, a `#` heading does not name the page, and code blocks have no card and no source link. A search still finds the page, but can't open it at such a heading. A link to one gives `anchor-missing`, and an [`[[example]]`](configuration.md) for a page with that many code blocks fails the build. A page with more than 1,000 footnotes or 10,000 mentions of them says so too, and from that line on they stay as written |
| `diagram-undrawn` | info | Only with [`plugins.mermaid`](plugins.md#diagrams): a `mermaid` block stays code, because it is of a kind or uses words that are not drawn, or is over a size limit. The message names the file, the line and the reason |
| `snippet-unlinked` | info | A code block has no source link, and why |
| `snippet-unsourced` | warning | Only where [sources are required](configuration.md#required-sources): no tracked file holds the lines of a code block, or several places do. Markdown files, images, files over 1 MB and files that are not UTF-8 text are not searched. Or a page has more than 10,000 code blocks, and the ones from the named line on were not looked for |
| `unsourced-unneeded` | warning | An `[[unsourced]]` entry names a snippet that needs none: it has a source, is too short, or its language is left out |
| `script-not-allowed` | info | A [script of the repository](themes.md#add-your-own-scripts) is left out, or a [plugin of your own](plugins.md#your-own-plugin) or the [playground](plugins.md#playground) is off, because the run has no `--allow-scripts` |
| `file-unsearched` | info | A file was not compared with the snippets |
| `description-missing` | info | The site has no introduction |
| `path-missing` | info, check only | Inline code names a path that is not tracked. It can be a mistake, or a generated file, a symbolic link, a submodule or an example |
| `page-unmatched` | info, check only | [A name in double brackets](knowledge-base.md#links-by-page-name) opens no page, or a page without that heading, or names no single [picture](knowledge-base.md#pictures-by-name) |
| `page-unlinked` | info, check only | No other page links to this one |
| `title-repeated` | info, check only | Another page has the same title |
| `code-changed` | info, check only | Code that the page links to, or maps a snippet to, [changed after the page did](#pages-older-than-their-code) |
| `history-unchecked` | info, check only | Some pages could not be compared with the history of their code, and why |

A mapping in `hemadoc.toml` that no longer holds is an error, here and in a build. So is an `[[unsourced]]` entry whose text is in no snippet, or in several that differ.

## Names that differ only in case or Unicode form

Some file systems, the default one of macOS among them, take `Guide.md` and `guide.md` for one file. They do the same with the two ways Unicode has to write an accented letter: `é` as one character, or as `e` and an accent. Such names look the same. hemadoc does so too, on every system:

- Of two documents that would become one page, the second is skipped, with `page-skipped`.
- Two images or other files whose paths differ only like this stop the build, which names both. The old site stays. Rename one.

## Pages older than their code

`code-changed` names files that differ from what they were at the last commit that changed the page. It says that a person may want to look, not that the page is wrong.

- The files are those the page reaches with a relative link, and those of its `[[example]]` mappings. Both need a known GitHub repository. A snippet linked by its exact lines does not count: those lines are still in the file.
- Other documents, images and licenses do not count, and neither does a full `https://github.com/...` address or a link to a folder.
- History is read along the first parent: a merged branch is one change, made at the merge.
- A page that differs from the commit is being written, so nothing is said about it.

`history-unchecked` counts the pages that got no answer, and says why: the clone is shallow or partial, a git object is damaged or can't be read, or the page's last change is out of reach. One run goes back 2,000 commits at most, and stops earlier after 100 MB of folder listings. In GitHub Actions, give `actions/checkout` the history with `fetch-depth: 0`.

## Folders outside the site

To check notes that are not published, such as a wiki for agents, give them their own configuration:

```toml
include = ["wiki/**"]
```

```sh
hemadoc check --config wiki/hemadoc.toml
```

## In CI

`--format github` writes annotations for a pull request, next to the document when the line is about one. GitHub limits how many it shows. `--format json` is for other tools: `pages`, `warnings` and `checks`, each with `severity`, `code`, `source` and `message`.
