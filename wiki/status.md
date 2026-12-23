# Status

Updated 2026-12-23, 02:10.

**Works.** A repository becomes a themed site with search, navigation and links from snippets to source. There are two presets, a JavaScript theme example, a Docker image, an action definition and a GitHub Pages recipe. M0 to M5 are done, without the stretch items.

See it:

```sh
scripts/gate                                                  # every check
dist/hemadoc build --root ../some-repository --out dist/site
xdg-open dist/site/index.html
```

**Not verified:**

- The action on GitHub itself. The image was run locally the way GitHub runs it.
- arm64, macOS, Safari and Firefox.

**Decisions to check:**

- Short, ambiguous or edited snippets get no link ([decision 3](decisions/0003-source-links.md)). In a 60-page documentation tree, 3 of 290 snippets were linked.
- An SVG file that could run script is left out, with a warning. So is any SVG with a DOCTYPE line, which Graphviz and Inkscape write. Deleting that line fixes it.
- Only `github.com` repositories get source links.
- On sites over 300 pages, the sidebar lists the current section and its neighbours, not every page.
- A checkout with CRLF line endings gets no snippet links.

**Blocked:** one call, by auto mode, with the reason "Undermining Oversight". It would have committed and pushed a change without the full gate, and edited the parked branch below. It was not retried. Nothing was published: no release, tag, package, image or Pages site.

**Parked:** The local branch `feat/own-links` turns full GitHub links to own documents into page links. Its gate is green, but review found it too loose: it must require http(s) and an empty part after the scheme, and leave `#user-content-` anchors alone. That fix was in the blocked call.

**Next:**

1. Run the action in a test repository, then decide on a first release.
2. Decide on the parked branch, then fix and merge it.
3. Refuse an output folder above the main repository of a linked git worktree ([backlog](backlog.md)).

The rest is in the [backlog](backlog.md).
