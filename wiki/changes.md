---
kind: guide
description: Recipes. For each common kind of change, the place to edit, what must change with it, and what proves it.
paths: [content, core, theme, app, scripts, docs]
checked: 961980d
---

# To change something

Every recipe starts with a failing test ([tdd-loop](../.agents/skills/tdd-loop/SKILL.md)) and ends with `scripts/gate`. What each check covers: [gate.md](gate.md).

## Keep the README and the docs current

In the pull request that makes the change, not in a later one. Only the comparison with other tools can wait, because it takes long:

| When this changes | Look at |
|---|---|
| Behaviour, a default, a limit or a message | The page in `docs/` that describes it, `README.md`, and `skills/hemadoc/SKILL.md`. Search all three for the old words |
| A feature that a new reader would choose hemadoc for | "What you get" in `README.md`, or the list folded below it, and its table beside the other tools |
| How a page looks | `site.gif`, `snippet.png`, `themes.png` in `docs/assets/`, and the pictures in the page about it |
| What a command prints | `check.svg` and `agents.svg` in `docs/assets/`, and the examples of output in `docs/` |
| The way from a repository to a site | `how-it-works.svg` in `docs/assets/` |
| Speed, memory or the size of a site | The pull request itself, and [performance.md](performance.md) when it names the old number. `docs/performance.md`, the README and `speed.svg` at the latest before the release: [release-check](../.agents/skills/release-check/SKILL.md) |

A change that needs none of these is common. Say so in the pull request when a reviewer could wonder.

## Allow an HTML attribute

The tag must be allowed first: its name is in `ALLOWED_TAGS`, `core/raw_html.blood`. The attributes are the cases of the `match` at the end of `open_raw_tag`, and `src` and `srcset` above it.

1. Find the kind of value:

   | Kind | Today | Check it with |
   |---|---|---|
   | URL of a link | `href` | `link_url` |
   | URL of an image | `src`, `srcset` | `image_url`, `source_set` |
   | Id | `id`, `name` | `is_anchor`, then `note_id`, or links to it are reported as dead. The id is written as it is; only `hd:` is refused |
   | Number | `width`, `height`, `colspan`, `rowspan` | `is_length` |
   | One of a few words | `align` | A comparison with each word |
   | Plain text | `title`, `alt`, `media` | Nothing: `push_attribute` escapes it |
   | No value | `open` | Nothing: only the name is written |

2. Write the hostile case in `script injection fails in every form`, `core/article_tests.blood`. Its helper `is_inert` finds a value that starts with `javascript`, `data` or `vbscript` in any attribute. For another danger, assert the exact output.
3. Add the case to the `match` with `push_attribute` alone, and see the hostile test fail. If it passes, the test is wrong.
4. Put the check from the table in front. Limit the attribute to the tags that need it. The test must pass now.
5. Add a normal case to `README HTML keeps its layout`, in the same file.
6. Add the attribute to the generator in `scripts/test-fuzz.mjs` if it can interact with nesting.

Never allow `style`, or a name that starts with `on`. `class` and `data-` names pass only through `html.keep`, minus the reserved ones ([decision 17](decisions/0017-kept-attributes.md)). `scripts/test-site.mjs` derives the reserved names from the built themes, and fails when `RESERVED_CLASSES` or `RESERVED_DATA` in `core/raw_html.blood` differs: a new rule or script may need a name added or removed. It reads scripts as text, so a name built from pieces at run time escapes it.

## Allow an HTML tag

Add it to `ALLOWED_TAGS`, and to `VOID_TAGS` if it has no end tag. Both are text with a space around **every** name; without the spaces the tag is silently unknown. Remove it from `DROPPED_TAGS` if it is there. A void tag also goes in `VOID` in `scripts/test-fuzz.mjs`. Then add a hostile and a normal case, as above. A tag that a browser can end by itself also goes in `scripts/test-frames.mjs`.

## Change how a link resolves

Edit `Links.resolve` in `core/links.blood`, the only judge of URLs in articles. `[[page]]` holds a name, not a URL: `Links.named`. Invariants and tests: [modules/core.md](modules/core.md#links). A new refusal needs a code in [report.md](report.md).

## Add a theme option

A key under `[theme]` needs no change in the core (`scripts` is the exception: a list with its own field, [decision 19](decisions/0019-own-scripts.md)): `parse_config` passes every other one as text, and `build_site` copies them to `theme.options` in the contract.

1. In `theme/theme.blood`, add a field to `Theme` and a case to the `match` in `Theme.new`. Refuse a wrong value there by name. Add the option to the message for unknown options.
2. Use the field where the page is drawn, for example in `head` for a `data-` attribute that `theme/assets/site.css` reads. After editing that file, run `scripts/embed.mjs` and build again, or the binary keeps the old one.
3. If the option **names a file**, the core must publish it: extend `add_theme_files` and `placed` in `core/site.blood`, which check through `add_named_file` ([decision 9](decisions/0009-theme-files.md)), and `docs/content-json.md`.
4. Add a row to the table in [docs/themes.md](../docs/themes.md).
5. Test a wrong value in `scripts/test-cli`, next to `unknown palette`, and the effect in `scripts/test-site.mjs`. `theme/` has no unit tests.

With `preset = "none"`, options reach the custom theme unchecked. Only `logo` and `css` are still judged by the core.

## Add a built-in plugin

[Decision 26](decisions/0026-built-in-plugins.md) says what one is.

1. The name in `PLUGINS` and in the list given to `only_keys`, both in `core/config.blood`. An article then asks with `<div data-NAME>`.
2. `plugin-NAME.js` and `plugin-NAME.css` in `theme/assets/`, and a line in the list `plugins` in `Theme.files`, `theme/theme.blood`. Then `scripts/embed.mjs`.
3. The script looks under `.article` only, starts its classes with `hd-` and its ids with `hd:`, and leaves a box it does not understand as it is. No name of a plugin may start with `data-hd-` or be in `RESERVED_DATA`.
4. In `scripts/test-site.mjs`, beside the others: a wrong shape, no JavaScript, print, a link into what it hides, a phone, and contrast in all looks. Measure one page with thousands of them, at one, two and four times the size.
5. `docs/plugins.md`, live, and `skills/hemadoc/SKILL.md`.

## Add a palette or a preset

- **Palette**: the name in `PALETTES` and its message, a colour in `icon`, both in `theme/theme.blood`; the colours in `theme/assets/site.css`; `scripts/embed.mjs`; the list `looks` in `scripts/test-site.mjs`, which measures contrast; `docs/themes.md`.
- **Preset**: the name in `PRESETS` and its message; its stylesheet in `theme/assets/`, chosen in `Theme.files`; `scripts/embed.mjs`; `docs/themes.md`. In `scripts/test-site.mjs`, three lists: `looks` (contrast), `branded` (logo and stylesheet), and the list in the loop over five widths (layout). A preset that is only in `looks` gets no layout test.

## Change CSS or JavaScript

Edit `theme/assets/`, then run `scripts/embed.mjs`, then build. Never edit `theme/assets.blood`. More in [modules/theme.md](modules/theme.md).

## Add a page to the docs

List it under `[[navigation]]` in `hemadoc.toml`, in reading order, or the `self` step of the gate fails with `page-unlisted`. Its first paragraph before the first `##` heading is its description in `llms.txt`: write one that stands alone.

## Change what users type

A command, a flag, a configuration key, a theme option, a report code or an input of the action: see whether `skills/hemadoc/SKILL.md` should say it. The `skill` step of the gate fails when the skill names something that is gone. It does not notice something new.

## Add a configuration key

1. In `core/config.blood`, add a field with a default to `Config`, the key to the list given to `only_keys` (space on both sides), and the read in `parse_config`.
2. Test it in `every key is read`, and the mistake in `mistakes are named`, in `core/config_tests.blood`.
3. Document it in [docs/configuration.md](../docs/configuration.md).

## Change `content.json`

See [modules/content.md](modules/content.md). The themes in `examples/` read it too.

## Colour another language

If `pkg/syntax` does not know it, or colours it badly, add a `Grammar` in `grammar_of`, `core/highlight.blood`, which wins over `pkg/syntax`. Add the name to the list in `highlighting never changes the code`. A new `tok-` class must be documented in `docs/content-json.md` and styled in `theme/assets/site.css`. `scripts/test-themes.mjs` fails until the table of classes there holds the new one.

## Move to another Blood release

The [workflow](../.github/workflows/blood.yml) or `scripts/update-blood VERSION` changes `scripts/install-blood`, `package.lock` and the version in `CONTRIBUTING.md`. The rest is yours:

1. Read the release notes and `UPGRADE.md` of every release since the last one, then run the gate. The script runs no migration (`blood rewrite --to`).
2. Try each problem of [blood-issues.md](blood-issues.md) again. Remove the fixed ones with their workaround, and name the new version.
3. Run `examples.blood` of the `blood-coding` skill in a scratch package, and name the version in its `Last run with` line.
4. Build this repository's site with the binary of before and of after, and compare the bytes. Measure speed ([performance skill](../.agents/skills/performance/SKILL.md)).

Write a version only where the script can change it without claiming anything: `CONTRIBUTING.md`, or a sentence in `blood-issues.md` or `examples.blood` that somebody has checked. `scripts/test-update-blood` holds what the script refuses.

## Change what is written or deleted

Read [decision 8](decisions/0008-output-folder.md) and [modules/app.md](modules/app.md) first. A new file from the theme belongs in `Theme.files`, so that `check_paths` sees it before anything is deleted. One that is written in pieces, like the search index, must be named in `plan_site`.

## Add a command-line option

Add it to `Cli` in `app/main.blood`, and to `Request` if loading needs it. For the action, add the input and argument in `action.yml` and a row in [docs/deploy.md](../docs/deploy.md). The action cannot leave a flag out, so a yes-or-no option travels as an environment variable, as `HEMADOC_STRICT` does. Test in `scripts/test-cli`.

## Change a decision

Write a new decision that supersedes the old one. The [wiki-maintain skill](../.agents/skills/wiki-maintain/SKILL.md) has the steps.
