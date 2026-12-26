---
name: review
description: Use before merging any pull request. A fresh reviewer who did not write the code checks it.
---

# Review

Give a new `reviewer` agent the diff command, the goal in one paragraph and the paths to read. Do not give your conclusions, worries or test results: they anchor the reader.

For each finding:

- **It holds**: write the failing test, fix, run `scripts/gate`.
- **It does not**: answer in the pull request with the line that proves it.

When the change touches code that runs for each page, file or snippet, ask for numbers from before and after ([performance](../performance/SKILL.md)).

Ask the reviewer to also search the README, `docs/` and the skill of hemadoc for statements, numbers and pictures that the change makes untrue ([what follows what](../../../wiki/changes.md#keep-the-readme-and-the-docs-current)).

Then ask the same reviewer to look at the fixes. Stop after three rounds. Park what is left in `wiki/backlog.md` with its evidence.

A pull request is ready when the gate and CI are green and no finding is open. Merging into `main` is a maintainer's decision: ask, unless your user already allowed it ([who decides](../../../wiki/goals.md#who-decides)).

## After the merge

Remove what the change left on the machine:

1. `git worktree remove PATH` for its worktree. Git refuses when a file is not committed: look at the file, do not force.
2. `git branch -D NAME` for the local branch, only when GitHub says the pull request is merged.

Copies for experiments go in `.tmp/` inside the worktree, which git ignores, so step 1 removes them too. The test scripts delete their own folder when they pass.
