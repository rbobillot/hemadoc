---
name: release-check
description: Use before asking a maintainer to merge the release pull request that release-please opens.
---

# Release check

1. `scripts/gate` is green on a clean checkout, and CI is green on the same commit. GitHub does not start CI on this pull request, because a bot opened it: find the waiting run with `gh run list --commit SHA --workflow CI`, then `gh run rerun ID`. Look at the last runs on `main` too, `gh run list --branch main --workflow CI`: two red ones went unseen before 0.16.0.
2. The README quick start works when pasted into an empty repository.
3. Every feature the README marks as done has a test. Everything else is marked as planned.
4. The README and the docs show this version. Read `git log LAST_TAG..origin/main` beside [what follows what](../../../wiki/changes.md#keep-the-readme-and-the-docs-current): text, pictures and diagrams.
5. The numbers are of this version, when anything since the last measurement touched `app/`, `content/`, `core/` or `theme/`. In a worktree of the release branch, so that the version is right, on a quiet machine:

   ```sh
   scripts/compare.mjs --only hemadoc --results wiki/data/compare.json   # the other tools stay as measured, the old version moves to `earlier`
   scripts/compare.mjs --table --results wiki/data/compare.json
   blood pkg fetch && blood build hemadoc.app.main -o dist/hemadoc && scripts/bench.mjs dist/hemadoc
   ```

   The row "patched to list every page" needs a second run with `LARGE_SITE` in `theme/theme.blood` raised to 1,000,000, for 1,000 and 5,000 pages, and results in another file. By hand, move `hemadoc-full-sidebar` in `compare.json` to `earlier`, and put the `hemadoc` entry of the other file in its place.

   Then, in a pull request to `main` before the release, change every place that names one: `docs/performance.md`, the README's table and first lines, `docs/assets/speed.svg` with its description, `wiki/performance.md`. Measure the other tools again when their versions change.
6. `git log -p LAST_TAG..origin/main`, with the tag of the last release, holds no secret, private name, personal path or e-mail address beyond the commit author.
7. `VERSION` in `app/main.blood`, `action.yml` and the docs agree.
8. A change of `content.json` that breaks themes has a new `SCHEMA`.
9. `wiki/status.md` lists what is unverified.

Publishing (tags, releases, images, Pages) is a maintainer's decision: prepare it, and do it only when your user already allowed it. Merging the release pull request publishes all of them.

## After the merge

A release is done when the docs site shows it. The `Docs` workflow publishes the site after the `Release` run of a release commit, with the action of that release. After any other push to `main` it is skipped. If the `Release` run of the release commit was cancelled and a later one made the release, start `Docs` by hand, as in step 3.

1. `gh run list --workflow Release` and `gh run list --workflow Docs`: both runs for the release commit succeeded.
2. The live site was built from it. This prints the commit of the tag, or a later one of `main`:

   ```sh
   curl -s https://rbobillot.github.io/hemadoc/ | grep -o 'blob/[0-9a-f]\{40\}' | sort -u
   ```

3. If not, run `gh workflow run Docs --ref main` and look again. It publishes, so ask first, unless your user already allowed it.
