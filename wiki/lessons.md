---
kind: record
description: Mistakes made once, one line each, so that they are not made again.
paths: []
checked: 7bd4d5f
---

# Lessons

- `blood test` checks only what the tests reach. A broken `main` passes, so the gate also runs `blood check` and a build.
- Work out an expected value by hand. Five wrong expectations on the first day were all guesses about trailing newlines and byte offsets.
- A catch-all on git errors made a damaged repository look like "no link". Name the harmless cases and fail on the rest.
- The first CI run was red because the gate had only been tried with a warm Blood store. Try a script from a clean checkout before trusting it.
- A crash loses what only a worker or a running command knew. Commit as soon as a worker reports, and have reviewers write findings to a file as they go.
- Browser tests need a deadline on every call. The first version hung for minutes on a page with scripts disabled, where timers never fire.
- A test suite that passes at once proves nothing yet. Breaking the theme on purpose showed that the phone overflow check could not fail.
- `Fs.write` creates files with mode 0600. GitHub Pages refuses those, so output files are created explicitly.
- A list of forbidden words did not keep script out of an SVG: a namespace prefix and two odd encodings got past it. Refuse what makes the trick possible (foreign namespaces, other encodings), not each spelling of it.
- `/tmp` can be a RAM disk with a quota. Copies of the repository for experiments go in `.tmp/` of the worktree, which git ignores and which leaves with it. One night left 7 GB behind.
- An exception to a security rule must be an exact match. "Accept the standard SVG DOCTYPE", written as a pattern, let a script in; three rounds of review found it. The exact match had a second hole, so the exception is gone.
- A fix made in a hurry is new code. Escaping footnotes by scanning for fences broke code blocks in four ways; asking the parser where the code is broke none.
- Run a page check on the page with the most features. The accessible-name check ran on a plain page and missed unnamed task checkboxes.
- Two reviewers and 91 tests missed what 2,000 random pages showed in half a second. Where inputs combine freely, add a fuzzer early: `scripts/test-fuzz.mjs`.
- Run the whole gate before every commit, also for a two-line fix. Auto mode stopped one that skipped it.
- See a new check fail before trusting it. The first phone menu check passed on the code it was written against.
- Two pull requests can each be green and red together: `hemadoc check` (#25) and the macOS job (#26) were. Update a branch to its target and rerun CI before merging, and check the target after.
- Delete a protection to see whether its test notices. Four did not.
- A site test failed only on a busy machine, because the address changes before the new page has loaded. Wait for the page, and never rerun until green.
- A program can exit before its last output is read. In Node, wait for `close`, not `exit`, before looking at the text: `scripts/test-serve.mjs` failed on macOS because of it.
- A test that imitates a program at work can be held up itself on a busy machine. Let it measure its own longest pause and repeat the round when that made it meaningless. `a build in progress is not shown` failed that way on macOS.
- A check that hangs at random may have no fault of its own: count what runs beside it. The browser test opened 79 tabs at once, and a browser on 3 cores went silent for a minute (#125). When a call gets no answer, ask the browser itself something and look at the load before suspecting the page. Start as many parts as there are cores, and count the programs around the test too: the gate started ten steps beside it.
- "Failed once on a busy machine" can be a fault of the product that a fast machine hides. Print the cause of a failed request (`error.cause` in Node) and what the program said, then make the slow case on purpose: a build of 3 s dropped a request on every run, which no fast build had shown.
- Bun goes on after an error that nobody awaits, where Node stops: a test with such an error printed "ok". `scripts/stop-on-error.mjs`, imported first, ends the script. Try a new runtime with a failure put in on purpose, not only with tests that pass.
- Look at what runs on `main` after a merge, not only at the checks of the pull request. Five runs of `Docs` failed in a row unseen: `hemadoc.toml` used `[plugins]`, which the released version that builds the site did not know yet.
- A green gate says nothing of a file that no step reads. On one day, `docs.yml` became invalid YAML (an unquoted `: ` in an `if:`), which would have stopped every deployment, and a page was committed with conflict markers. The gate passed both. `scripts/test-files.mjs` now reads such files. After a merge with conflicts, list them with `git diff --name-only --diff-filter=U` before `git add -u`, which marks them all as solved.
- A test that fails about once in 1,000 runs can still be worked out from its log. The two folders of the preview test had the same port, which their paths decide, and the log held the paths. Make the rare case on purpose, and see the old test fail in the same words before you call it a race.
