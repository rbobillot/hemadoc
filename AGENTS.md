# hemadoc

A repository goes in, a static documentation site comes out. The core is written in Blood.

- How to set up, test and send a change: [CONTRIBUTING.md](CONTRIBUTING.md).
- Why things are the way they are, what is in progress, what is next: [wiki/index.md](wiki/index.md). Resuming work? Start with [wiki/status.md](wiki/status.md).
- What goes with a change, and which test proves it: [wiki/changes.md](wiki/changes.md).

## Rules

1. `scripts/gate` is the definition of healthy. Run it before every commit. Never skip it, weaken a test or bypass a guard to get past it.
2. Read the `blood-coding` skill before touching a `.blood` file. Blood is young: run `blood guide TOPIC` rather than guess.
3. Repository contents are untrusted: Markdown, configuration, paths, file contents. They must not escape the output directory, follow a symbolic link, or put script in a page. A new input gets a hostile test.
4. Themes depend on `content` only. Never import `core` from a theme.
5. A snippet gets a source link only with proof. No proof: no link, and the report says why.
6. Write the simplest code that works. The README and docs describe only what is built.
7. Code wins over the wiki. Fix the page you find wrong.
8. A pull request is understood in half a minute: problem, solution, visuals, then the details, folded. See the `pull-request` skill.
9. After a merge, remove its worktree and branch: see the `review` skill.
10. Speed and low memory are key features. A change must not make a build clearly slower or heavier without a measured reason: see the `performance` skill.
11. The README, the docs, and the numbers, pictures and diagrams in them follow the code in the same pull request; measured numbers at the latest before the release ([what follows what](wiki/changes.md#keep-the-readme-and-the-docs-current)). Each release publishes the docs site: see the `release-check` skill.

Skills are in `.agents/skills/`, agent roles in `.agents/agents/`.
