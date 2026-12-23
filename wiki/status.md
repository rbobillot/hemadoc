---
kind: state
description: What works now, what is unverified, blocked or parked, and what comes next. Start here to resume work.
paths: []
checked: 49c5781
---

# Status

Updated 2026-12-23, 04:30.

**Works.** A repository becomes a themed site with search, navigation and links from snippets to source. There are two presets, a JavaScript theme example, a Docker image, an action definition and a GitHub Pages recipe. `hemadoc check` reports without building, and `hemadoc serve` previews a site and reloads it on each change, for the built-in presets. M0 to M3 and M5 are done, without the later ideas. M4 is done: `main` is tagged `v0.0.1`, and the action and the Pages recipe work on GitHub ([hemadoc-test](https://github.com/rbobillot/hemadoc-test)). release-please prepares the next releases; a maintainer merges its pull request.

See it:

```sh
scripts/gate                                                  # every check
dist/hemadoc build --root ../some-repository --out dist/site
xdg-open dist/site/index.html
dist/hemadoc serve --root ../some-repository                  # http://127.0.0.1:4000/
```

**Not verified:**

- Safari, touch screens and older Firefox. The Docker image on arm64.

**Decisions to check:**

- Short, ambiguous or edited snippets get no link ([decision 3](decisions/0003-source-links.md)). In a 60-page documentation tree, 3 of 290 snippets were linked.
- An SVG file that could run script is left out, with a warning. So is any SVG with a DOCTYPE line ([decision 7](decisions/0007-svg-doctype.md)).
- Only `github.com` repositories get source links.
- On sites over 300 pages, the sidebar lists the current section and its neighbours, not every page.
- A checkout where git converted line endings to CRLF gets no snippet links.

**Blocked:** one call, by auto mode, with the reason "Undermining Oversight". It would have committed and pushed a change without the full gate, and edited the links to own documents. It was not retried. The maintainer approved that work later, and it was done with the gate.

**Next:**

1. The skill (#17), then theme commands in `serve` (#16) and the graph (#19). Their design is confirmed (#21). The agent (#23) builds on them.
2. Report pages older than the code they quote (#18).
3. A prebuilt image, if a maintainer wants one: building the action takes 43 of its seconds on each run (#13). Compress or split the search index of large sites.

The rest is in the [backlog](backlog.md).
