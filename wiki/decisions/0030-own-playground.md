---
kind: decision
description: Why the playground of our own docs is built in the docs workflow and not committed, and why an engine can hold one for each language.
paths: [playground, scripts/playground, scripts/test-playground.mjs, .github/workflows/docs.yml, theme/assets/playground-worker.js]
checked: 50d064a
---

# 30. Our docs run our own check, built in the workflow

**Context.** The [playground](0029-playground.md) of our own docs should check a `hemadoc.toml`. A second set of rules in JavaScript would drift from the real ones. The example page of `pond` is on the same site, and a site has one engine.

**Decision.**

- `playground/check.blood` calls `parse_config` and `Theme.new`, as the command line does, and compiles to WebAssembly. `playground/config.js` only finds the place of a message in the text, and offers the nearest right name.
- The compiled file is not in git. The docs workflow builds it from the commit it publishes and stages it. The gate builds it and tries it in a browser.
- An engine can export `engines`, one for each label of a code block. It came before the first release of the playground, so nothing changed for anybody.
- The docs site is built with `allow-scripts`. `hemadoc.toml` names no script but the engine. The build is a job of its own, without the token that deploys.

**Not chosen.**

- The compiled file in git. Nobody can review it, it grows the history with each change of the rules, and it can be old.
- A place in the errors of the core. The messages name the key, and only the playground needs more. When two lines fit a message, it shows none.

**Consequences.** Without `scripts/playground` and `git add -f`, a local build with `--allow-scripts` shows the code cards with "The check is not available". The docs workflow now needs Clang, lld and Blood. If one can't be installed, the docs are not published, and the release is not touched.

**Evidence.** `scripts/test-playground.mjs`, `playground/check_tests.blood`, and `playground: an engine for each language` in `scripts/test-site.mjs`.
