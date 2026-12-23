# Check

```sh
hemadoc check            # report only, writes nothing
hemadoc check --strict   # fails when there is a warning
```

It reads the repository the way a build does, and reports what the files can prove. It can't tell whether a sentence is true. Use it to find the pages that need a person's look.

| Code | Level | Meaning |
|---|---|---|
| `link-missing` | warning | A link or image leads to nothing in the repository or the pinned revision, or no GitHub repository is known for it |
| `link-unsafe` | warning | An address of a kind that is not allowed, such as `javascript:`, or a file that is not a supported image |
| `image-unsafe` | warning | An SVG that could run script |
| `anchor-missing` | warning | The page exists, the heading does not |
| `page-skipped` | warning | A document can't become a page, or a folder marked as a built site is not read |
| `page-unlisted` | warning | A page is in no `[[navigation]]` section |
| `snippet-unlinked` | info | A code block has no source link, and why |
| `file-unsearched` | info | A file was not compared with the snippets |
| `description-missing` | info | The site has no introduction |
| `path-missing` | info, check only | Inline code names a path that is not tracked. It can be a mistake, or a generated file, a symbolic link, a submodule or an example |
| `page-unlinked` | info, check only | No other page links to this one |
| `title-repeated` | info, check only | Another page has the same title |

## Names that differ only in case

Some file systems, the default one of macOS among them, take `Guide.md` and `guide.md` for one file. hemadoc does so too, on every system:

- Of two documents that would become one page, the second is skipped, with `page-skipped`.
- Two images or other files whose paths differ only in case stop the build, which names both. The old site stays. Rename one.

Accented letters written in two Unicode forms are not compared yet.

A mapping in `hemadoc.toml` that no longer holds is an error, here and in a build.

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
