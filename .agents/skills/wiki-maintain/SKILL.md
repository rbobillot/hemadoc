---
name: wiki-maintain
description: Use when a decision is made, a module changes shape, or a wiki page disagrees with the code.
---

# Maintain the wiki

| Page | Write there |
|---|---|
| `status.md` | What works, what is open, what is blocked, next three tasks. Rewritten, not appended |
| `goals.md` | Milestones and what "done" means |
| `backlog.md` | Work not started, with evidence |
| `decisions/NNNN-title.md` | One choice: context, decision, consequences. Superseded, never rewritten |
| `modules/NAME.md` | What a package promises and the traps in it. Not a retelling of the code |
| `lessons.md` | One line per mistake worth not repeating |
| `blood-issues.md` | Blood bugs with a minimal reproduction and the workaround |
| `log.md` | `## [YYYY-MM-DD] op \| title`, newest last, one or two lines |

- Every page is reachable from `index.md`.
- Link to code by path. Do not copy signatures: they go stale.
- Measured numbers come with the command, machine and commit.
- Code wins. Correct the page in the same change.
- This repository is public: no names, text or paths from private projects.
