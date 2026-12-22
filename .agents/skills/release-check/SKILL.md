---
name: release-check
description: Use before tagging a release or opening the pull request to `main`.
---

# Release check

1. `scripts/gate` is green on a clean checkout, and CI is green on the same commit.
2. The README quick start works when pasted into an empty repository.
3. Every feature the README marks as done has a test. Everything else is marked as planned.
4. The screenshot shows the current theme.
5. `git log -p main..` holds no secret, private name, personal path or e-mail address beyond the commit author.
6. `VERSION` in `app/main.blood`, `action.yml` and the docs agree.
7. A change of `content.json` that breaks themes has a new `SCHEMA`.
8. `wiki/status.md` lists what is unverified.

Publishing (tags, releases, images, Pages) is a maintainer's decision. Prepare it, do not do it.
