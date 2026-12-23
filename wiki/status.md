# Status

Updated 2026-12-23, 01:53.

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

**Blocked:** nothing. Nothing was published: no release, tag, package, image or Pages site.

**Next:**

1. Run the action in a test repository, then decide on a first release.
2. Turn absolute GitHub links to this repository's own documents into page links.
3. Compress or split the search index of large sites.

The rest is in the [backlog](backlog.md).
