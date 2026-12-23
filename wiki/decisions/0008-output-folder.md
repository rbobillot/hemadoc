---
kind: decision
description: What a build may delete, and the checks that keep it from deleting the repository, its sources or a stranger's files.
paths: [app/output.blood, app/main.blood, scripts/test-cli]
checked: 7bd4d5f
---

# 8. An output folder that holds the site's sources is refused

**Context.** Each build starts from an empty folder, so no old page survives. The marker of [decision 4](0004-untrusted-repositories.md) was not enough: review found builds that deleted a page or stylesheet kept inside the output folder, and one, run from a linked worktree, that deleted the main repository.

**Decision.** `open_output` is the only code that deletes, and it deletes only what is inside `--out`. Before anything is deleted, all of this must hold:

| Rule | Where |
|---|---|
| `--out` is a real folder, not a symbolic link | `open_output` |
| It is empty, or holds the marker `.hemadoc` | `open_output` |
| It has no `.git` directly inside | `open_output` |
| It is not the repository, its git folder, or a folder above either | `check_sources` |
| It does not hold the configuration, a page, an asset or a linked code file | `check_sources` |

Folders are compared by identity, not by name, so another spelling or a link in the path changes nothing. A symbolic link inside the folder is removed, not followed.

**Consequences.** Not protected, on purpose or by limit:

- Anything else in a marked folder is deleted, tracked or not. Committed output must stay replaceable, so being tracked does not protect a file.
- A theme that writes into the output folder, like the JavaScript example, must run again after each build.

A new kind of source must be added to `sources` in `write_site`, or a build can delete it.

**Evidence.** Pull requests [10](https://github.com/rbobillot/hemadoc/pull/10) and [12](https://github.com/rbobillot/hemadoc/pull/12). Tests: `a directory hemadoc did not make is left alone`, `a rebuild removes stale files`, and the end of `scripts/test-cli` (`a build deleted its own source`, `a build deleted the main repository`).
