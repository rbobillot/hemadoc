# 1. Four packages around one contract

**Context.** Themes must depend on the contract only, and the core must be testable without a disk.

**Decision.** `content` (the contract), `core` (Markdown, links, snippets, navigation), `theme` (presets) and `app` (git, disk, command line). `core` reads the repository through one service, `Source`, which `app` answers from git and tests answer from memory.

**Consequences.** Blood refuses an undeclared import, so a theme that reaches into the core does not compile. Four small manifests to keep.
