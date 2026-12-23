# Status

Updated 2026-12-23, 01:15.

**Works, gate green on `feat/themes`:** themed sites with search and source links, two presets, a JavaScript theme, the Docker image and the action definition.

```sh
scripts/gate
dist/hemadoc build --root ../some-repository --out dist/site
```

**Open pull requests, stacked, to merge in this order into `night/integration`:** #1 core, #2 grove theme, #3 delivery, #4 presets. None is merged. They wait for two independent reviews (hostile input, correct results) and a visual critique.

**Not verified:** the action on GitHub itself, arm64, macOS, Safari and Firefox.

**Blocked:** nothing.

**Next:** fix what the reviews find, merge the stack, open the pull request to `main` and leave it unmerged.
