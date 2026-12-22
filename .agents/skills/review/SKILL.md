---
name: review
description: Use before merging any pull request. A fresh reviewer who did not write the code checks it.
---

# Review

Give a new `reviewer` agent the diff command, the goal in one paragraph and the paths to read. Do not give your conclusions, worries or test results: they anchor the reader.

For each finding:

- **It holds**: write the failing test, fix, run `scripts/gate`.
- **It does not**: answer in the pull request with the line that proves it.

Then ask the same reviewer to look at the fixes. Stop after three rounds. Park what is left in `wiki/backlog.md` with its evidence.

Merge when the gate and CI are green and no finding is open.
