---
kind: decision
description: Four packages around one contract, so that a theme cannot reach the core and the core needs no disk.
paths: [workspace.blood, content/package.blood, core/package.blood, theme/package.blood, app/package.blood, core/source.blood]
checked: 7bd4d5f
---

# 1. Four packages around one contract

**Context.** Themes must depend on the contract only, and the core must be testable without a disk.

**Decision.** `content` (the contract), `core` (Markdown, links, snippets, navigation), `theme` (presets) and `app` (git, disk, command line). `core` reads the repository through one service, `Source`, which `app` answers from git and tests answer from memory.

**Consequences.** Blood refuses an undeclared import, so a theme that reaches into the core does not compile. Four small manifests to keep.

**Correction, 2026-12-23.** The first consequence is wrong. Blood 0.0.19 accepts an undeclared import between members of a workspace, so nothing but review stops a theme from calling the core. See [blood-issues.md](../blood-issues.md). The decision stands.

**Later, 2026-12-23.** The gate now stops it: [package boundaries](../gate.md#package-boundaries).

Later: [decision 9](0009-theme-files.md) on files a theme needs.
