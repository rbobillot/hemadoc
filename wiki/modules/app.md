---
kind: module
description: The side of hemadoc that touches git, the disk and the terminal, with its invariants, traps and tests.
paths: [app, action.yml, Dockerfile, scripts/test-image]
checked: 49c5781
---

# app

Owns every side effect. `app/app_tests.blood` tests what works in memory; `scripts/test-cli` tests the rest with real repositories. The order of a build is in [build.md](../build.md).

## Reading: `app/repository.blood`

- It never runs `git`. It opens the index, objects and packs through `pkg/git`. A shallow clone is enough for a build.
- `Checkout.files` is the list of what exists for hemadoc. `read_tracked` does **not** check it: see [security.md](../security.md#known-gaps).
- `read_generated` reads the one kind of untracked file that reaches a page ([decision 15](../decisions/0015-generated-markdown.md)). `is_absent` answers "nothing there" only when no link or file stands on the way, so that a refused file is never taken for a missing one. `wall_above` keeps other repositories and the git folder out, and looks below the root only, so that a linked worktree works.
- **A damaged git object fails the build.** `resolve_pin` names the harmless errors, and both it and `Checkout.pin` fail on all others. A catch-all once made a broken repository look like "no link".
- `Checkout.pin` reads each folder of tracked files once and keeps the object of each file, so that `is_pinned` only hashes and compares. Looking each path up again took most of a build on a packed repository. Of two tree entries with one name it takes the first, as git does. A name with U+FFFD counts as missing: `pkg/git` decodes names that are not UTF-8 to that, so two files can look the same, and 0.6.0 could link to the wrong one.
- A branch or a short hash is refused as `--revision`, because links under it would move. An annotated tag's own hash is replaced by its commit, which GitHub can open.
- In a linked worktree, `repo.root` is the worktree and `repo.common_dir` is the git folder of the main repository. The `origin` URL and the protection of the history use the second.

## History: `app/history.blood`

Answers `history` of the `Source` service, for `hemadoc check` alone.

- It walks first parents from the pinned commit until it finds the last change of each page that uses code, then compares that commit's blobs with the pinned ones. Changed and changed back is no change.
- **A page whose last change it does not reach gets no hint**, only a count: a shallow or partial clone, more than `MAX_COMMITS`, or more than `MAX_TREE_BYTES` of tree entries. The second matters when old trees are far larger than today's files. An error here never fails the check, unlike the reading above, because a hint is not worth it.
- It opens only the folders of wanted files, and keeps them between commits. Do not replace this with `diff_trees`, which walks everything a tree names: a small repository can name a huge one.

## Writing: `app/output.blood`

The only code that writes the site, and `open_output` is the only code that deletes. What may be deleted, and what stops it: [decision 8](../decisions/0008-output-folder.md).

- `create` opens files exclusively with mode 0644. `Fs.write` gives 0600, which GitHub Pages refuses. Exclusive also means it never writes through a link.
- `check_paths` judges all paths together before anything is deleted. `Output.write` judges each one again. Keep both.
- `check_paths` compares paths through `folded`, in `core/text.blood`, as `choose_pages` does, so that the answer is the same on every system. `Output.write` compares exact names.
- `folded` follows the case folding of the macOS default, short of rare letters. It normalizes first (form NFD), with the tables in `core/unicode.blood`, because `std` cannot.
- Folders that differ only in case (`docs/a.html`, `Docs/b.html`) are not refused. A system that ignores case puts both in one folder.
- **No half file keeps its name after a failed write.** `Output.write` removes a file it could not finish. A kill can still leave one small file cut short; the next build replaces it. `Output.open`, `append` and `finish` write a large one in pieces as `.hemadoc.part`, which gets its name at the end, so not even a kill leaves half of it. That name is refused for files of the site, like the marker. `scripts/test-cli` limits the size of a file to prove both.
- `finish` looks before it renames, because a rename replaces what is there. Exclusive creation does that for `write`.
- A path given to `Output.write` or `Output.open` but not to `check_paths` can fail after the old site is gone.

## Preview: `app/serve.blood`

`hemadoc preview`, or `serve`. The only file that opens a socket. How to use it: [docs/preview.md](../../docs/preview.md).

- **The site is a table in memory.** `file_of` turns a request into a key of that table, so no request reaches the disk. Do not add a fallback that reads a file.
- **`is_local_host` is a wall, not a convenience.** A website can point its own name at 127.0.0.1; its requests still carry that name in `Host`. `Cross-Origin-Resource-Policy` stops the rest: another website loading the search index as a script.
- `answer` finds `guide.html` for `/guide`, redirects `/docs` to `/docs/` and takes `404.html`, for both modes. A redirect is built from a name of the table, percent-encoded: never from the request as sent.
- **No service worker** (`refusal_of`), and a folder has its own port (`folder_port`): previews follow each other on this machine, and a browser keeps them apart by origin only.
- The reload script is a file that loads itself again, because the page policy allows no inline script and no connection. Only `add_reload` adds it, so a build never has it.
- `stamp` compares file times every 500 ms, and the HEAD commit too: `git commit --amend` can leave the index as it was. It is taken before a rebuild reads the files, so that an edit during the build is seen next time.
- Without `--theme` it uses `plan_site` and `each_file`, like `write_site`, and writes nothing. `each_file` leaves out `content.json` and the search index, so both callers add them.
- `package.blood` and `workspace.blood` approve more for `http` than the preview uses, because that package also holds a client, TLS and workers. Only `main` and the preview declare `Net`, so the compiler refuses a socket in `build`.
- Known gaps: [issue 16](https://github.com/rbobillot/hemadoc/issues/16).

## Built folders: `app/folder.blood`

`preview FOLDER` ([decision 20](../decisions/0020-built-folders.md)). It never loads a repository and never writes.

- **`walk` is a wall**, shared with the output of a theme command. It never follows a link and judges every limit before a file is read. Only the folder the user named may be a link: the root is `FOLDER/.`.
- A check that found nothing new is followed by a wait of ten times its length (`pause_after`, 500 ms to 10 s), in both modes. While a folder differs from what is served the wait is 500 ms, or a file written every few seconds would hold back a change for ever.
- Every 500 ms the folder is listed with one `stat` per file. It is read again when the listing differs from what is served and equals the last one (`due`). A build that pauses that long is shown half done: `--run` loads after the command ended. An empty or missing folder keeps the last good site.
- A listing is noted before its files are read, so a folder that can't be read is tried once, and a change during the read is seen.
- `--run` watches `source_stamp`: tracked files and `--watch`, less all below the folder. Folders themselves do not count, or a command that removes and remakes one would start itself again. The index only says when to list the tracked files again: `git status` rewrites it.

## Theme commands: `app/theme_command.blood`

Why it works this way: [decision 11](../decisions/0011-theme-commands.md).

- The only code that starts a program. Only `main` and the preview declare `Process`, so the compiler refuses one in `build`.
- `run_theme` calls `write_site` on a new folder, so the theme gets what a build gives it, `preset = "none"` included.
- **`read_site` is a wall.** It checks that the folder is still a folder, then reads it through `walk` of `app/folder.blood`: no link followed, regular files only (a pipe would block), and number and size bounded before any read. The limits are at the top of the file.
- `Process.run` with a time limit would take the command out of hemadoc's process group. `scripts/test-theme-command.mjs` sends Ctrl+C to the group and checks that the theme stops.
- `watched` lists what `--watch` names, and `run_shell` starts `--run` too. `stamp` compares the names too, so a new or removed file counts, and follows the one link the user named.

## MCP server: `app/mcp.blood`

`hemadoc mcp` ([decision 33](../decisions/0033-mcp.md)). How to use it: [docs/mcp.md](../../docs/mcp.md).

- **Standard output is the protocol.** Anything said to a person goes to standard error.
- It reads only: no call may write, and no output folder is opened. `scripts/test-mcp.mjs` compares every file of the repository before and after.
- `refresh` takes `stamp` before it loads, as the preview does. A call that finds nothing changed costs one `stat` per tracked file.
- While it loads again, the old docs and the new are both in memory.

## Command line: `app/main.blood`

- `plan_site`, then `write_site`, hold the order that protects the old site. Read [build.md](../build.md#what-holds) before moving a line in it.
- A build writes `content.json` only when `Plan.content` says so ([decision 22](../decisions/0022-content-on-request.md)); `run_theme` sets `publish` so that a theme command always gets it. `plan_site` keeps the name in its list of paths either way.
- `write_site` writes `content.json` and the search index one page at a time, because each is as large as all pages together ([numbers](../performance.md#lighter-builds)). `plan_site` names both paths itself, since no list of files has them: `scripts/test-cli` puts a script at the place of the search index.
- All repository text goes through `printable` before it reaches the terminal: in `main`, `report` and `command_text`. JSON goes through `plain_json` in `core/text.blood`, `graph.json` included, which escapes the same characters instead of removing them.
- With `--format json` or `github`, `check` keeps stdout for the report alone, so that a program can read it. The summary of `github` goes to stderr. The last line of a build prints only numbers and `--out`.
- Only `check` calls `load` with `thorough`.
- `VERSION` is written twice in this file, in the constant and in the `cli.Command` attribute, and also in each `package.blood`.
- `action.yml` always passes `--revision`, empty when unset. An empty text must keep meaning "not given".
