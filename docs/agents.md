# Use hemadoc with an agent

[`skills/hemadoc/SKILL.md`](../skills/hemadoc/SKILL.md) teaches a coding agent to add a site to a repository, fix its report, and set up CI. It is one Markdown file, so any agent can read it.

## Claude Code

For all your projects:

```sh
mkdir -p ~/.claude/skills/hemadoc
curl -fsSL https://raw.githubusercontent.com/rbobillot/hemadoc/main/skills/hemadoc/SKILL.md -o ~/.claude/skills/hemadoc/SKILL.md
```

For one project, put it in `.claude/skills/hemadoc/SKILL.md` of that repository. Then ask: "Add a docs site to this repository."

## Other agents

Save the file where your agent looks for skills, or give it the file with your request.

## Files an agent can read

Every build also writes, beside the site:

| File | Holds |
|---|---|
| `graph.json` | The pages with their headings, and what each one links to, names or quotes |
| `llms.txt` | One line per page, in the order of the sidebar, as [llms.txt](https://llmstxt.org/) describes |
| `docs/install.md`, and so on | The Markdown of each page, at its path in the repository |

Only the pages of the site are in them, so a file that is excluded or not tracked adds nothing. The Markdown is the author's, without what the pages hide:

- the front matter;
- HTML comments, `<!DOCTYPE …>`, `<?…?>` and CDATA;
- in a block of HTML, the elements that go with their content, such as `<script>` and `<style>`;
- link definitions that no link uses, such as `[//]: # (a note)`.

Everything else stays, including what a page does not show but a reader of the source sees: the attributes of HTML tags, the words after the language of a code block, and table cells beyond the last column. Do not keep a secret in a published file.

### graph.json

Each node and each edge is on its own line, so a plain search answers most questions:

```sh
grep -F '"to":"src/load.rs"' _site/graph.json    # which pages describe it, or may need an update when it changes
grep -E '"to":"src["/]' _site/graph.json         # the same for a folder and all in it
grep -F '"from":"docs/use.md"' _site/graph.json  # what one page depends on
```

An edge is something a page writes, never a guess:

| `kind` | The page | `to` |
|---|---|---|
| `links` | Has a link or an image | A page, with the heading in `anchor` when that page has it, or a tracked file or folder |
| `names` | Writes the exact path of a tracked file or folder in inline code. A folder needs a `/` | That path |
| `quotes` | Has a snippet with a [source link](../README.md#snippets-that-point-at-real-code), or a mapped one | The file, with the `lines` |
| `describes` | Lists the path in `paths: [a, b]`, on one line of its front matter | That path |

`from` is the page, `section` the id of the heading it is under (empty before the first one), and `line` the line on which its paragraph, list item, table or code block starts. Paths are paths in the repository. `schema` is `1`, and changes when a field changes meaning or goes away.

A page that does not write a path has no edge to it: an empty answer does not prove that no page is about the file. A full GitHub URL of a code file makes no edge either.

## A knowledge base that agents keep

Agents can write their own notes as linked Markdown pages: an index to read first, the current status, a log, one page per decision. hemadoc writes none of it. With `paths: [...]` in the front matter of a page, the graph says which notes to reread when a file changes.

Notes that are not for visitors stay out of the site, and get a configuration of their own:

```toml
# wiki/hemadoc.toml
include = ["wiki/**", "README.md", "docs/**"]
```

```sh
hemadoc check --strict --config wiki/hemadoc.toml        # dead links and anchors
hemadoc build --config wiki/hemadoc.toml --out _notes    # _notes/graph.json and _notes/llms.txt
```

Do not publish that folder, and add it to `.gitignore`. This repository's [`wiki/`](https://github.com/rbobillot/hemadoc/tree/main/wiki) works this way.
