---
kind: decision
description: Why a build with a preset leaves content.json out of the site unless the configuration asks for it.
paths: [core/config.blood, app/main.blood, app/serve.blood, app/theme_command.blood]
checked: 0e19abe
---

# 22. A preset publishes `content.json` only when asked

**Context.** A preset draws the pages and the search index itself, so no reader of the site needs `content.json`. It is about half of a site of 1,000 pages.

**Decision.**

- With `grove` or `paper`, a build writes it only with `[content] publish = true`. With `none` it is always written: a theme draws the site from it.
- `preview` without `--theme` serves what a build publishes. With `--theme`, the command always finds the file in its folder.
- The name stays reserved in every case, so no page or copied file can take it.
- The document and `hemadoc content` do not change ([decision 2](0002-content-contract.md)).

**Not chosen.** A command-line option: the choice belongs to the project, as its theme does.

**Consequences.** A program that read `content.json` from a published site with a preset, or a theme run after `hemadoc build` with a preset, needs `publish = true`. A rebuild removes the old file, as the output folder is emptied first ([decision 8](0008-output-folder.md)).

**Evidence.** `scripts/test-cli` (the parts on preset none and on reserved names), `scripts/test-serve.mjs`, `scripts/test-theme-command.mjs`.
