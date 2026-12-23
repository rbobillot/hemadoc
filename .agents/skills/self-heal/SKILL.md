---
name: self-heal
description: Use when the gate, CI, a build or a tool fails unexpectedly.
---

# Self-heal

1. Read the first error in full. Later ones are often its echo.
2. Reproduce it with the smallest command.
3. Name the root cause in one sentence. If you cannot, you are not ready to fix it.
4. Write a test that fails because of it, then fix the cause.
5. Add one line to `wiki/lessons.md`. If the line is already there, the lesson did not work: turn it into a check in `scripts/gate`.

Blood itself is wrong? Reduce it, add it to `wiki/blood-issues.md`, use the smallest workaround.

Never delete or weaken a test, skip the gate, retry until green, or go around a guard. A blocked action stays blocked: write it in `wiki/status.md`. After three failed attempts, park the task with its evidence.
