---
name: tdd-loop
description: Use for any behaviour change or bug fix in this repository, from the first test to the commit.
---

# TDD loop

1. Say the behaviour in one sentence. That is the test title.
2. Write the test where the behaviour lives: `*_tests.blood` next to the module, `scripts/test-cli` for anything needing real git or disk, `scripts/test-site.mjs` for the browser.
3. Run it and watch it fail for the reason you expect. A test that passes at once proves nothing: break the code to check it.
4. Write the smallest code that passes. `blood test -k NAME`.
5. Refactor with the tests green. Remove what the change made useless.
6. `scripts/gate`, then commit.

New input from a repository? Add a hostile case: `../`, a symbolic link, `<script>`, `javascript:`, control characters, a huge file.

A wrong expectation is fixed by working out the right answer by hand, never by copying the output.
