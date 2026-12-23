---
kind: module
description: The side of hemadoc that touches git, the disk and the terminal, with its invariants, traps and tests.
paths: [app, action.yml, Dockerfile]
checked: a938613
---

# app

Owns every side effect. `app/app_tests.blood` tests what works in memory; `scripts/test-cli` tests the rest with real repositories. The order of a build is in [build.md](../build.md).

## Reading: `app/repository.blood`

- It never runs `git`. It opens the index, objects and packs through `pkg/git`. A shallow clone is enough.
- `Checkout.files` is the list of what exists for hemadoc. `read_tracked` does **not** check it: see [security.md](../security.md#known-gaps).
- **A damaged git object fails the build.** `resolve_pin` and `is_pinned` name the harmless errors and fail on all others. A catch-all once made a broken repository look like "no link".
- A branch or a short hash is refused as `--revision`, because links under it would move. An annotated tag's own hash is replaced by its commit, which GitHub can open.
- In a linked worktree, `repo.root` is the worktree and `repo.common_dir` is the git folder of the main repository. The `origin` URL and the protection of the history use the second.

## Writing: `app/output.blood`

The only code that writes the site, and `open_output` is the only code that deletes. What may be deleted, and what stops it: [decision 8](../decisions/0008-output-folder.md).

- `create` opens files exclusively with mode 0644. `Fs.write` gives 0600, which GitHub Pages refuses. Exclusive also means it never writes through a link.
- `check_paths` judges all paths together before anything is deleted. `Output.write` judges each one again. Keep both.
- A path given to `Output.write` but not to `check_paths` can fail after the old site is gone.

## Command line: `app/main.blood`

- `write_site` holds the order that protects the old site. Read [build.md](../build.md#what-holds) before moving a line in it.
- All repository text goes through `printable` before it reaches the terminal: in `main`, `report` and `command_text`. JSON goes through `plain_json`, which escapes the same characters instead of removing them.
- With `--format json` or `github`, `check` keeps stdout for the report alone, so that a program can read it. The summary of `github` goes to stderr. The last line of a build prints only numbers and `--out`.
- Only `check` calls `load` with `thorough`.
- `VERSION` is written twice in this file, in the constant and in the `cli.Command` attribute, and also in each `package.blood`.
- `action.yml` always passes `--revision`, empty when unset. An empty text must keep meaning "not given".
