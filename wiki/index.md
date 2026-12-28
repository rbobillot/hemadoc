---
kind: index
description: Map of the wiki by task and by topic. Read this first, then open one page.
paths: []
checked: 7bd4d5f
---

# Wiki

Read this page, then the one page your task needs. The code wins over anything written here. Rules for reading and updating: the [wiki-maintain skill](../.agents/skills/wiki-maintain/SKILL.md).

## I want to...

| Task | Open |
|---|---|
| Resume work, or see what is open | [status.md](status.md) |
| Find something to do | [GitHub issues](https://github.com/rbobillot/hemadoc/issues) for planned work, [backlog.md](backlog.md) for smaller notes |
| Change something and know what goes with it | [changes.md](changes.md): one recipe per kind of change |
| Change how links resolve, HTML is filtered, snippets match, or the sidebar is built | [modules/core.md](modules/core.md) |
| Change git, the disk, the command line or the output folder | [modules/app.md](modules/app.md) |
| Change how a site looks, or search | [modules/theme.md](modules/theme.md) |
| Change `content.json` | [modules/content.md](modules/content.md) |
| Change the graph, `llms.txt` or the published Markdown | [decision 10](decisions/0010-files-for-agents.md) |
| Change what an agent gets from `hemadoc mcp` | [decision 33](decisions/0033-mcp.md) |
| Change what a reader copies for an agent | [decision 12](decisions/0012-copy-for-an-agent.md) |
| Know what a build may delete, and what stops it | [decision 8](decisions/0008-output-folder.md) |
| Accept a new input, or loosen a rule about HTML, SVG, paths or symbolic links | [security.md](security.md) |
| Understand a warning, a snippet without a link, a refused `--out`, or a failed build | [report.md](report.md) |
| Fix a red gate or CI, or run one check alone | [gate.md](gate.md) |
| Know what needs a maintainer | [goals.md](goals.md#who-decides) |
| Know what a link shows for a tag, or follow a build from the command to the files | [build.md](build.md) |
| Know what a word means here | [glossary.md](glossary.md) |
| Write in this wiki | the [skill](../.agents/skills/wiki-maintain/SKILL.md) |

## Why is it like this?

| Decision | In short |
|---|---|
| [0001](decisions/0001-four-packages.md) | Four packages around one contract |
| [0002](decisions/0002-content-contract.md) | `content.json` carries safe HTML with snippet placeholders |
| [0003](decisions/0003-source-links.md) | A source link needs proof |
| [0004](decisions/0004-untrusted-repositories.md) | Repository contents are hostile |
| [0005](decisions/0005-output-paths.md) | Pages keep their repository paths |
| [0006](decisions/0006-large-site-sidebars.md) | Over 300 pages, a page lists its neighbours only |
| [0007](decisions/0007-svg-doctype.md) | An SVG with a DOCTYPE is refused, without exception |
| [0008](decisions/0008-output-folder.md) | An output folder that holds the site's sources is refused |
| [0009](decisions/0009-theme-files.md) | The core publishes the logo and stylesheet, not the theme |
| [0010](decisions/0010-files-for-agents.md) | The graph and the other files for agents |
| [0011](decisions/0011-theme-commands.md) | A theme command runs on a throwaway copy of the site |
| [0012](decisions/0012-copy-for-an-agent.md) | A reader copies a page for their own agent |
| [0013](decisions/0013-page-name-links.md) | `[[page]]` opens a page only when it can mean one |
| [0014](decisions/0014-obsidian-comments.md) | `%% … %%` is taken out before anything reads the text |
| [0015](decisions/0015-generated-markdown.md) | A generated file may stand in for a tracked page |
| [0017](decisions/0017-kept-attributes.md) | Raw HTML keeps `class` and `data-` only on request, and never hemadoc's own names |
| [0018](decisions/0018-page-parts.md) | An article also comes as a list of parts, not as offsets |
| [0019](decisions/0019-own-scripts.md) | Scripts of the repository are published only when the build allows them |
| [0020](decisions/0020-built-folders.md) | A built folder is previewed from memory, never from the disk |
| [0021](decisions/0021-adapted-snippets.md) | An adapted snippet names a text for each side |
| [0022](decisions/0022-content-on-request.md) | A preset publishes `content.json` only when asked |
| [0023](decisions/0023-no-chat-box.md) | The reader's own agent answers, not one built into hemadoc |
| [0024](decisions/0024-required-sources.md) | A project can require a source for its snippets, as a warning |
| [0025](decisions/0025-slots.md) | A project fills three places of a preset with Markdown of its own |
| [0026](decisions/0026-built-in-plugins.md) | Tabs and charts are built in, and asked for by name |
| [0027](decisions/0027-own-plugins.md) | A plugin of the project is a folder, and needs the switch for scripts |
| [0028](decisions/0028-diagrams.md) | Mermaid blocks are drawn during the build, by the core |
| [0029](decisions/0029-playground.md) | The playground is a frame of ours and an engine of the project, in a worker |
| [0030](decisions/0030-own-playground.md) | Our own docs run our own check, built in the workflow and not committed; an engine for each language |
| [0031](decisions/0031-awesome-lists.md) | A long list is searched in the page as it is, without data beside it |
| [0032](decisions/0032-facts-of-a-list.md) | Stars and dates of a list come from a file of the repository, and the build writes them into the page |
| [0033](decisions/0033-mcp.md) | `hemadoc mcp` has `search` and `read`, for agents without a shell |
| [0034](decisions/0034-footnotes.md) | Footnotes are written in place, then moved to the end; what cannot move stays as written |
| [0036](decisions/0036-wiki-pictures.md) | `![[picture]]` shows the one image with that name, and a wiki is read without configuration |
| [0037](decisions/0037-links-as-github-finds-them.md) | A link finds its heading in any case, and a page whose name has an extension in it |
| [0035](decisions/0035-wiki-links.md) | A link without `.md` opens a page by name, and `Home.md` can be the first page |

## What we learned

- [goals.md](goals.md): the product, the milestones, what done means.
- [lessons.md](lessons.md): mistakes not to repeat.
- [blood-issues.md](blood-issues.md): problems in Blood and the workarounds.
- [performance.md](performance.md): measurements and budgets.
- [log.md](log.md): what happened, in order.
- [sources/readme-study.md](sources/readme-study.md): what well-known READMEs do.
