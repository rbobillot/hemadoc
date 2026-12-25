---
kind: decision
description: How serve runs a theme of the user's own, and what it reads back.
paths: [app/theme_command.blood, app/serve.blood, scripts/test-theme-command.mjs]
checked: ec71617
---

# 11. A theme command runs on a throwaway copy of the site

**Context.** [Issue 21](https://github.com/rbobillot/hemadoc/issues/21) confirmed that a theme command comes only from the command line, and runs after the preset so that it can change or add pages. The preview keeps the site in memory, and a theme is a program that needs files.

**Decision.** `hemadoc preview --theme COMMAND` (first named `serve`) writes the site into a new folder, runs `COMMAND FOLDER` with `/bin/sh`, reads the regular files back into memory and removes the folder. `--watch PATH` adds a theme that git does not track.

| Chosen | Instead of | Why |
|---|---|---|
| A new folder for each run | One output folder for the whole preview | No page of an earlier run survives, and nobody has to pick a safe folder to empty |
| `/bin/sh` | Splitting the words | Quotes, `&&` and `cd` work as the user types them. The text is theirs, and no repository text is added to it |
| `mktemp -d` | A folder with a fixed or guessed name | A preview can be private, so only the user may open it, and nobody can make it first |
| Tracked files, and `--watch` | Guessing the theme's folder from the words of the command | A guess can watch a file that the command writes, and then it runs without end |
| No time limit | A limit of some minutes | With one, `Process.run` gives the command its own process group, and Ctrl+C no longer stops it |

**Consequences.** `build` has no `--theme`: run the theme on the folder it wrote. A command that does not end holds the preview until Ctrl+C. Ctrl+C during a run leaves the temporary folder. hemadoc does not limit what the command does: it has the user's rights.

**Evidence.** `scripts/test-theme-command.mjs`, and [issue 16](https://github.com/rbobillot/hemadoc/issues/16).
