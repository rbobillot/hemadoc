---
kind: decision
description: Why the graph of the docs is a file of its own, what counts as an edge, and what the published Markdown leaves out.
paths: [core/graph.blood, core/site.blood, app/main.blood]
checked: ec71617
---

# 10. Agents get files beside the site, not a new contract

**Context.** [Issue 19](https://github.com/rbobillot/hemadoc/issues/19) asks for a graph of the docs for agents. [Issue 21](https://github.com/rbobillot/hemadoc/issues/21) confirmed that it is a file of its own and that hemadoc writes no prose.

**Decision.**

- The core makes `graph.json`, `llms.txt` and the Markdown of each page (`agent_files`), and `app` writes them with every build, whatever the preset. `content.json` does not change.
- There is a file and no command to query it. One record a line makes a text search enough. Whether agents need more is for their first real user to say.
- An edge is something a page writes: a link, an exact tracked path in inline code, a snippet with a proven source, or a path in the front matter `paths`. No match by base name or by words.
- The published Markdown drops what the page hides on purpose: front matter, comments, `[//]: #` lines. In doubt about a comment, it is removed.
- A folder with a tracked `.hemadoc` holds a committed site, so its Markdown is not read as pages. Without this, the copies would become pages of the next build.
- No command makes an empty knowledge base, since that would be hemadoc writing prose. The skill and [docs/agents.md](../../docs/agents.md) describe one.

**Consequences.** A front matter path is the one thing in the graph that no page shows, so one that names an excluded or non-page Markdown file is dropped. A configuration that includes the notes and the docs gives the graph of both without publishing the notes, as `wiki/hemadoc.toml` does.

**Evidence.** The tests of `core/graph_tests.blood`, and `scripts/test-cli`.
