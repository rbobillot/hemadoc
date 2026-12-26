---
kind: guide
description: One build from the command line to the written site, with what each step guarantees and where it can stop.
paths: [app, core/site.blood, theme/theme.blood]
checked: a938613
---

# One build, start to end

`hemadoc build` runs these steps in order. `hemadoc content` stops after step 6 and prints the JSON. `hemadoc check` stops after step 7 and writes nothing.

| Step | Where | What it does |
|---|---|---|
| 1. Open | `open_checkout` in `app/repository.blood` | Finds the repository around `--root` and lists its tracked regular files |
| 2. Configure | `read_config` in `app/main.blood`, `parse_config` in `core/config.blood` | Reads `hemadoc.toml`, or uses defaults when it is absent. Any other `--config` must exist |
| 3. Name | `load` in `app/main.blood` | Takes the first of `--repository`, the configuration, `GITHUB_REPOSITORY`, `origin` |
| 4. Pin | `pin` in `app/main.blood`, `Checkout.pin` in `app/repository.blood` | Takes the first of `--revision`, the tag being built, the checked-out commit. Notes which tracked files that commit lacks |
| 5. Assemble | `build_site` in `core/site.blood` | See below. Reads files only through the `Source` service |
| 6. Contract | `Site` in `content/content.blood` | One value holds everything a theme may know |
| 7. Report | `report` in `app/main.blood` | Prints the [checks](report.md) to stderr. With `--strict`, a warning stops here |
| 8. Prepare | `plan_site`, then `write_site`, in `app/main.blood` | Checks theme settings, every output path, every image and the output folder |
| 9. Empty | `open_output` in `app/output.blood` | Deletes the old site |
| 10. Write | `Output.write` in `app/output.blood` | `content.json` ([not always](decisions/0022-content-on-request.md)), the [files for agents](decisions/0010-files-for-agents.md), assets, pages, the theme's own files, then the search index |

## What a link shows

`pin` returns the text that stands for the revision in every source link:

| Built with | The link shows |
|---|---|
| `--revision v1.2.0`, a lightweight or an annotated tag | `v1.2.0` |
| `--revision` and a full commit hash | That hash |
| `--revision` and the hash of an annotated tag object | The hash of its commit, because GitHub opens nothing for the other |
| `--revision` and a branch or a short hash | Nothing: the build fails |
| No `--revision`, in a GitHub run for a tag (`GITHUB_REF_TYPE`, `GITHUB_REF_NAME`) | The tag, if its commit is the checked-out one |
| Anything else | The full hash of the checked-out commit |

## Inside `build_site`

The order matters:

1. `choose_pages` picks the Markdown files and their output paths.
2. `Links.new` and the page table are filled, and `block_unsafe_images` reads every tracked SVG. Both must be done **before** any article is rendered, because `Links.resolve` answers from them.
3. `render_article` runs once per page. It returns HTML, headings, fences, images, problems, inline code, and jumps (links to a page or a heading).
4. `check_anchors` compares the jumps with the ids of all pages. This is why jumps are collected first and judged later.
5. `link_snippets` checks `[[example]]` mappings, then scans the tracked files one at a time for the other fences.
6. Pages, navigation, landing page and assets are put together, then `agent_files` makes the graph, `llms.txt` and the Markdown copies.
7. Only for `hemadoc check` (`thorough`): `check_paths_in_text` and `check_reach` add hints. A build leaves them out, so that it does not start to report more by itself.

## What holds

- **Nothing is deleted before step 9.** Every failure that can be known earlier must be found earlier. If you add a check that can fail, put it in step 8 or before. `scripts/test-cli` proves it for a wrong setting, a path collision, also by case, and an oversized image.
- **After step 9 the old site is gone.** A full disk, or a file that changes during the build, leaves a partial site: some files are missing, and those that are there are whole. The build fails, so do not publish the folder.
- **Same input, same bytes.** The hash key made in `load` is random, so nothing may depend on it. `scripts/test-cli` compares two builds.
- With `preset = "none"`, step 8 makes no theme and step 10 writes `content.json`, the files for agents, `.nojekyll` and the assets.

Next: [modules/core.md](modules/core.md), [modules/app.md](modules/app.md), [modules/theme.md](modules/theme.md).
