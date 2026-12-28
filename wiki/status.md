---
kind: state
description: What works now, what is unverified, blocked or parked, and what comes next. Start here to resume work.
paths: []
checked: 49c5781
---

# Status

Updated 2026-12-28, for 0.18.0.

**Not released yet.** A link finds its heading in any case, and a page whose name has an extension in it ([decision 37](decisions/0037-links-as-github-finds-them.md)). In Safari on a Mac, the lists to choose from in the playground and the list search are 44 px high, and a link into a closed fold arrives there.

**Works.** hemadoc publishes its own docs at <https://rbobillot.github.io/hemadoc/>, with the released action, on each release. A release holds binaries for Linux x86-64 and arm64 (glibc 2.34 or newer) and macOS arm64, beside the images. Every build also writes a graph of the docs, `llms.txt` and the Markdown of each page ([decision 10](decisions/0010-files-for-agents.md)). A repository becomes a themed site with search, navigation and links from snippets to source. A `[[page]]` link opens a page by its name ([decision 13](decisions/0013-page-name-links.md)), and Obsidian comments stay out of the site ([decision 14](decisions/0014-obsidian-comments.md)). A snippet that was changed on purpose can link to its code too ([decision 21](decisions/0021-adapted-snippets.md)), and a project can require a source for every snippet ([decision 24](decisions/0024-required-sources.md)). A sidebar entry can have its own label and icon or form a group, and a page can stay out of the sidebar. A site can keep chosen classes and data attributes of raw HTML ([decision 17](decisions/0017-kept-attributes.md)), and read pages that a tool of the project generated ([decision 15](decisions/0015-generated-markdown.md)). [Knowledge base](../docs/knowledge-base.md) says how to publish one, or keep it private. `scripts/bench.mjs` measures speed, memory and sizes, and CI fails a pull request that is clearly worse than its base. `scripts/compare.mjs` sets hemadoc beside seven other tools ([results](../docs/performance.md)). A theme gets each page as ordered parts, folds included ([decision 18](decisions/0018-page-parts.md)). A repository can name its own scripts, published only with `--allow-scripts` ([decision 19](decisions/0019-own-scripts.md)). There are two presets, theme examples in JavaScript, TypeScript and Blood, a Docker image, an action definition and a GitHub Pages recipe. A [skill](../docs/agents.md) teaches a user's agent to set up a site and CI, and to answer questions from the docs ([decision 23](decisions/0023-no-chat-box.md)). `hemadoc check` reports without building, hints at pages older than their code, and `hemadoc preview` (or `serve`) previews a site and reloads it on each change, the repository's or any built folder ([decision 20](decisions/0020-built-folders.md)). `preview --theme` runs a theme of the user's own after the preset. A project can put a banner, a line after each article and a footer of its own into a preset ([decision 25](decisions/0025-slots.md)). Tabs and bar charts are built in as [plugins](../docs/plugins.md) ([decision 26](decisions/0026-built-in-plugins.md)), and a project adds its own from a folder, with `--allow-scripts` ([decision 27](decisions/0027-own-plugins.md)). Mermaid blocks become pictures during the build ([decision 28](decisions/0028-diagrams.md)). A code block can be an editor that an engine of the project checks, with `--allow-scripts` ([decision 29](decisions/0029-playground.md)). Those of our own docs run our own check of a `hemadoc.toml` ([decision 30](decisions/0030-own-playground.md)). A long list of links, such as an awesome list, gets a search by words and by category with `plugins.awesome` ([decision 31](decisions/0031-awesome-lists.md)). A JSON file of the repository can give its entries stars, a date, a licence and an archived flag, which the build writes into the page and the reader can sort by ([decision 32](decisions/0032-facts-of-a-list.md)). Each page of the presets copies its Markdown for a reader's own agent ([decision 12](decisions/0012-copy-for-an-agent.md)). `hemadoc mcp` gives an agent without a shell `search` and `read` over the docs of a local repository ([decision 33](decisions/0033-mcp.md)). Footnotes are drawn as on GitHub ([decision 34](decisions/0034-footnotes.md)). A link without `.md` opens a page by its name, and `Home.md` can be the first page ([decision 35](decisions/0035-wiki-links.md)). `![[picture]]` shows an image by its name, and a GitHub wiki builds without configuration ([decision 36](decisions/0036-wiki-pictures.md)). M0 to M3 and M5 are done, without the later ideas. M4 is done: releases are tagged `v*`, and the action and the Pages recipe work on GitHub. release-please prepares the next releases; a maintainer merges its pull request.

See it:

```sh
scripts/gate                                                  # every check
dist/hemadoc build --root ../some-repository --out dist/site
xdg-open dist/site/index.html
dist/hemadoc preview --root ../some-repository                # http://127.0.0.1:4000/
```

**Not verified:**

- That `code-changed` is useful: in a trial on eight public repositories it spoke twice, and neither page needed a change.
- A real GitHub Pages deployment of an image from a dot folder: the test imitates what the upload action leaves out.
- The macOS binary on a macOS 15 older than the one that builds it, and one downloaded by a browser (its signature is ad hoc only, and it is not notarised).
- Safari on a phone and touch screens. Safari 27.3 on a Mac passes what the site test can run there, plugins included. What it can't (no JavaScript, paper, errors in the console, a real clipboard, VoiceOver) is parts 2 and 3 of [issue 180](https://github.com/rbobillot/hemadoc/issues/180).
- Safari 17.5, and any browser older than those in [themes](../docs/themes.md#browsers): the test only takes `light-dark()` away in a current Chromium. Chrome 123 and Firefox 127 were run by hand.
- The button for an agent with a real clipboard in Firefox and Safari (the test replaces it), and on a published site.
- The comment rules against the Obsidian app: they follow its help page.
- The sidebar groups with a real screen reader.
- Generated Markdown in a real GitHub workflow with the action, on macOS where `.GIT` and `.git` are one folder, and with a bare repository inside the checkout.
- `hemadoc mcp` in Claude Desktop and VS Code. Claude Code 2.1.358 got the right answer to one question with it, with no other tool.
- The first pull request that the [workflow for new Blood releases](../.github/workflows/blood.yml) opens by itself: it has only run when there was nothing new. Look at its branch, its text and its CI.
- A banner, a line after the article and a footer in Safari, on paper and with a screen reader.
- The plugins on paper in Safari, on a touch screen and with a screen reader, and words in a closed tab found with Ctrl+F by hand.
- The list search on paper in Safari, on a touch screen and with a screen reader, and a list inside tabs.
- The facts and the sort in Firefox and with a screen reader by ear, and the workflow of `examples/awesome/` on GitHub. Its script, `refresh.mjs`, has run against the API of GitHub once, for one list (225 addresses, 3 requests, exit 0), through a local forwarder to `gh api graphql`.
- The playground on a touch screen, with a screen reader and with a real input method.
- Drawn diagrams with a screen reader, and on paper in Firefox and Safari. Whether their text fits its box with a system font much wider than the one of the test machine, since the package estimates the width.
- The comparison with other tools on another machine, and how good any tool's search is.

**Decisions to check:**

- The browsers the themes are made for, listed in [themes](../docs/themes.md#browsers).
- Comments are hidden in every repository, with no option, so `%%` twice on a line outside code hides what is between them.
- Short, ambiguous or edited snippets get no link ([decision 3](decisions/0003-source-links.md)). In a 60-page documentation tree, 3 of 290 snippets were linked.
- An SVG file that could run script is left out, with a warning. So is any SVG with a DOCTYPE line ([decision 7](decisions/0007-svg-doctype.md)).
- Only `github.com` repositories get source links.
- On sites over 300 pages, the sidebar lists the current section and its neighbours, not every page.
- A checkout where git converted line endings to CRLF gets no snippet links.

**Blocked:** one call, by auto mode, with the reason "Undermining Oversight". It would have committed and pushed a change without the full gate, and edited the links to own documents. It was not retried. The maintainer approved that work later, and it was done with the gate.

**Next:** make hemadoc adaptable enough to replace a site written by hand, with a preset where possible and a small theme where not.

1. A real awesome list published with hemadoc ([146](https://github.com/rbobillot/hemadoc/issues/146)).
2. Leftovers: the browser tests in Firefox and Safari ([15](https://github.com/rbobillot/hemadoc/issues/15), and [180](https://github.com/rbobillot/hemadoc/issues/180) for Safari on a Mac).

The rest is in the [backlog](backlog.md).
