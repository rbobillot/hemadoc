---
kind: decision
description: Why a repository can name its own scripts, and why only the person who runs a build can publish them.
paths: [core/config.blood, core/site.blood, theme/theme.blood, app/main.blood, action.yml]
checked: 3dde8f6
---

# 19. Scripts of the repository are published only when the build allows them

**Context.** [Issue 91](https://github.com/rbobillot/hemadoc/issues/91). A project wants components of its own, such as a chart over a table. The repository is hostile ([decision 4](0004-untrusted-repositories.md)), and a script on a site can do anything on its origin.

**Decision.**

- A component is [kept markup](0017-kept-attributes.md) and a script. There is no new syntax. Without JavaScript the reader keeps the Markdown.
- `[theme] scripts` names tracked `.js` files, 16 at most. It has its own field: an option is text and always reaches `content.json`.
- Only the command line or the environment allows them: `--allow-scripts`, or `HEMADOC_ALLOW_SCRIPTS=true`, which the action sets. The configuration has no key for it.
- Without it a script is neither a file of the site nor a path in `content.json`. A wrong name is an error all the same, so it shows before the day it is allowed. A script that is too large, or missing on disk, is an error only when it is copied, as for an image.
- The report line is an info, `script-not-allowed`: `--strict` on pull requests with scripts off is the safe setup and must pass.
- The presets load them with `<script defer src>`, after their own. Classic scripts: a module does not load from `file://`.
- The page policy gained `worker-src 'none'`. It stops a page from registering a service worker, which goes on answering after the script left the site. It does not stop a script that means harm: the policy is a `<meta>` of our pages, so a script can open a published SVG, which has none, and register the worker from there. Only the host can close that, with a header.
- hemadoc never runs, judges or changes a script.

**Not chosen.**

- A `[theme]` key that allows them. The repository would allow itself.
- A list of checks on the script. None can prove what JavaScript does.

**Consequences.** An allowed script is as trusted as the person who allowed it: [security.md](../security.md#accepted). Custom HTML around a page is not built ([issue 114](https://github.com/rbobillot/hemadoc/issues/114)).

**Evidence.** `scripts/test-cli` (the part on scripts of the repository), `scripts/test-serve.mjs`, `scripts/test-site.mjs` (`scripts: a page cannot register a service worker`, which fails without the directive) and the tests about scripts in `core/site_tests.blood`.
