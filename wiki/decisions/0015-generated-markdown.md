---
kind: decision
description: Why a git-ignored file may stand in for a tracked page, and the limits on it.
paths: [core/config.blood, core/site.blood, app/repository.blood, app/serve.blood, app/main.blood]
checked: 002a51a
---

# 15. A generated file may stand in for a tracked page

**Context.** Some projects run a tool over their Markdown, for example to add the output of each example. The result is git-ignored, and [decision 4](0004-untrusted-repositories.md) lets hemadoc read only files of the git index ([issue 86](https://github.com/rbobillot/hemadoc/issues/86)).

**Decision.** `[content] overlay` maps a tracked folder to a generated one. This relaxes decision 4 for one kind of file only.

- **The git index still chooses the pages.** hemadoc asks only for the twin of a page, at the same path under the generated folder. It never lists that folder.
- **The walls are those of a tracked file.** No symbolic link in any part of the path, regular files only, `MAX_MARKDOWN`, UTF-8. The configuration can name no folder outside the repository or with a `.git` part.
- **Git's folders stay closed.** No twin is read from the git folder, whatever its name, or through a folder below the root that has a `.git` entry: another checkout, a submodule, a linked worktree. The root may have one.
- **The page stays the tracked one.** Address, "View source" and relative links are those of the tracked file. A source link therefore opens the source of the page, not the text on it. The [rule of decision 3](0003-source-links.md) is about snippets and is unchanged: they link to tracked code, byte for byte equal to the pinned commit.
- **A missing folder is an error**, because the tool did not run. So is a tracked folder that holds no page and no excluded Markdown, because it is a mistake in a name. A missing file is a warning, `generated-missing`, so that `--strict` does not publish a half run. A file that is there and refused is never replaced by the tracked one.
- hemadoc never runs the tool, and there is no `revision` setting.

**Consequences.** hemadoc can't tell a tool's output from any other untracked file. A hostile configuration can publish an untracked Markdown file whose folder and name its author knows or guesses, since a tracked page of that name is theirs to add. Accepted: the feature is reading a file git does not track. Whoever can write the generated folder chooses the text of pages, with the same limits on it as the text of a tracked file. Line numbers count in the file that was read. `code-changed` compares the history of the tracked page, since a generated file has none. `serve` watches the twins of all tracked files under each folder, and whether each folder is there.

**Evidence.** `a generated file stands in for the tracked page` and `an overlay names folders inside the repository only` in the core tests, and the generated Markdown cases of `scripts/test-cli`.
