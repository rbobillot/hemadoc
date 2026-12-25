---
kind: state
description: What works now, what is unverified, blocked or parked, and what comes next. Start here to resume work.
paths: []
checked: 49c5781
---

# Status

Updated 2026-12-25, after 0.7.0.

**Works.** hemadoc publishes its own docs at <https://rbobillot.github.io/hemadoc/>, with the released action, after each push to `main`. A release holds binaries for Linux x86-64 and arm64 (glibc 2.34 or newer) and macOS arm64, beside the images. Every build also writes a graph of the docs, `llms.txt` and the Markdown of each page ([decision 10](decisions/0010-files-for-agents.md)). A repository becomes a themed site with search, navigation and links from snippets to source. A `[[page]]` link opens a page by its name ([decision 13](decisions/0013-page-name-links.md)), and Obsidian comments stay out of the site ([decision 14](decisions/0014-obsidian-comments.md)). A sidebar entry can have its own label and icon or form a group, and a page can stay out of the sidebar. A site can keep chosen classes and data attributes of raw HTML ([decision 17](decisions/0017-kept-attributes.md)), and read pages that a tool of the project generated ([decision 15](decisions/0015-generated-markdown.md)). [Knowledge base](../docs/knowledge-base.md) says how to publish one, or keep it private. `scripts/bench.mjs` measures speed, memory and sizes, and CI fails a pull request that is clearly worse than its base. A theme gets each page as ordered parts, folds included ([decision 18](decisions/0018-page-parts.md)). A repository can name its own scripts, published only with `--allow-scripts` ([decision 19](decisions/0019-own-scripts.md)). There are two presets, theme examples in JavaScript, TypeScript and Blood, a Docker image, an action definition and a GitHub Pages recipe. A [skill](../docs/agents.md) teaches a user's agent to set up a site and CI. `hemadoc check` reports without building, hints at pages older than their code, and `hemadoc serve` previews a site and reloads it on each change. `serve --theme` runs a theme of the user's own after the preset. Each page of the presets copies its Markdown for a reader's own agent ([decision 12](decisions/0012-copy-for-an-agent.md)). M0 to M3 and M5 are done, without the later ideas. M4 is done: releases are tagged `v*`, and the action and the Pages recipe work on GitHub ([hemadoc-test](https://github.com/rbobillot/hemadoc-test)). release-please prepares the next releases; a maintainer merges its pull request.

See it:

```sh
scripts/gate                                                  # every check
dist/hemadoc build --root ../some-repository --out dist/site
xdg-open dist/site/index.html
dist/hemadoc serve --root ../some-repository                  # http://127.0.0.1:4000/
```

**Not verified:**

- The `speed` job of CI on GitHub's runners: its limits come from runs on one machine ([performance.md](performance.md#the-limits-of-the-check)).
- That `code-changed` is useful: in a trial on eight public repositories it spoke twice, and neither page needed a change.
- A real GitHub Pages deployment of an image from a dot folder: the test imitates what the upload action leaves out.
- The macOS binary on a macOS 15 older than the one that builds it, and one downloaded by a browser (its signature is ad hoc only, and it is not notarised).
- Safari on a phone and touch screens. Safari 27.3 on a Mac passes what it can run.
- Any old browser itself. The oldest versions in [themes](../docs/themes.md#browsers) come from published support tables, and the test only takes `light-dark()` away in a current Chromium.
- The button for an agent with a real clipboard in Firefox and Safari (the test replaces it), and on a published site.
- The comment rules against the Obsidian app: they follow its help page.
- The sidebar groups with a real screen reader.
- The input `allow-scripts` in a real GitHub workflow: the action runs the image of the last release, which does not know it yet.
- Generated Markdown in a real GitHub workflow with the action, on macOS where `.GIT` and `.git` are one folder, and with a bare repository inside the checkout.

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

1. Custom HTML around a page (#114), when a project needs it.
2. Links for adapted examples, reused excerpts, and required sources (#90).
3. Small leftovers: the menu (#95), text taken from raw HTML (#109), a page of empty headings (#102), and the browser tests (#15).
4. The agent (#23): the button that copies a page is built. How a built-in agent would reach a model is the maintainer's choice, asked on the issue.

The rest is in the [backlog](backlog.md).
