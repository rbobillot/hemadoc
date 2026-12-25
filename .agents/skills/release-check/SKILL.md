---
name: release-check
description: Use before asking a maintainer to merge the release pull request that release-please opens.
---

# Release check

1. `scripts/gate` is green on a clean checkout, and CI is green on the same commit. GitHub does not start CI on this pull request, because a bot opened it: find the waiting run with `gh run list --commit SHA --workflow CI`, then `gh run rerun ID`.
2. The README quick start works when pasted into an empty repository.
3. Every feature the README marks as done has a test. Everything else is marked as planned.
4. The screenshot shows the current theme.
5. `git log -p LAST_TAG..origin/main`, with the tag of the last release, holds no secret, private name, personal path or e-mail address beyond the commit author.
6. `VERSION` in `app/main.blood`, `action.yml` and the docs agree.
7. A change of `content.json` that breaks themes has a new `SCHEMA`.
8. `wiki/status.md` lists what is unverified.

Publishing (tags, releases, images, Pages) is a maintainer's decision. Prepare it, do not do it.
