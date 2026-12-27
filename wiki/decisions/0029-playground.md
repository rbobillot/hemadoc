---
kind: decision
description: Why the playground is a frame of hemadoc around an engine of the project, run in a worker, and what it needs to be trusted.
paths: [core/config.blood, core/site.blood, content/content.blood, theme/theme.blood, theme/assets/plugin-playground.js, theme/assets/playground-worker.js, examples/playground]
checked: 8460e52
---

# 29. The playground is a frame of ours and an engine of the project, in a worker

**Context.** [Issue 145](https://github.com/rbobillot/hemadoc/issues/145). A reader should change an example and see at once whether it is right, whatever the language of the library.

**Decision.**

- `plugins.playground` names a folder. It holds `engine.js`, an ES module with `check`, and maybe `run` and `about`. The contract is in [plugins.md](../../docs/plugins.md#playground).
- hemadoc brings the frame: the editor, the problems, the output, the choice of examples. A page asks with `<div data-playground>`, as for a [built-in plugin](0026-built-in-plugins.md). The name can no longer be a plugin of the project.
- The engine is code of the repository, so it needs `--allow-scripts` ([decision 27](0027-own-plugins.md)). Without it the playground is off as a whole.
- Published: the tracked `.js`, `.wasm` and `.json` files directly in the folder, 16 at most, and only when a page uses the playground.
- The engine runs in a worker, never in the page. An endless loop is ended from outside, and nothing it returns is read as HTML.
- The page policy has `worker-src 'self'` on a page with a playground only, so only in a build that allowed scripts. All other pages keep `'none'` ([decision 19](0019-own-scripts.md)).
- One worker for a page, and one question at a time: the time of an answer is then that of one question.
- The editor is a `textarea` over a coloured `pre`, which grows with the text. No library, and nothing to scroll.
- A fix and Reset go through the browser's own editing command, so that Undo takes them back.
- `content.json` gets an optional `playground`, the path of `engine.js`. It is not in `plugins`, whose scripts a theme loads into the page.

**Not chosen.**

- CodeMirror or another editor. It is large, and every example would bring it.
- The engine in the page. A loop would freeze it, and the engine would have the page.
- A server that runs code. A docs site should work when nobody pays for one.
- One worker for each editor. A page of many examples would start many.

**Consequences.** On a page with a playground, a script of the site could register a service worker from a file of the site. Only allowed scripts run there, which could already do so through an SVG ([decision 19](0019-own-scripts.md)). A worker has the policy of its own response, so on a host that sends none the engine can fetch from anywhere: it is as trusted as a script. An engine often fails on a half-typed text. So a `check` that throws, or returns no list, closes its editor only when the block as written was never checked. Else the editor keeps the text and says that the check failed. The worker is ended only when it is late: one that threw is alive. A browser starts no worker from `file://`, where the code card stays. Completions are not built.

**Evidence.** The tests about the playground in `core/config_tests.blood` and `core/site_tests.blood`, and the parts on it in `scripts/test-cli` and `scripts/test-site.mjs`. A build with the binary of before and of after gave the same bytes for the site of this repository, with and without `--allow-scripts`, and for its wiki.
