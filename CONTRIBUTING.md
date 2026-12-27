# Contributing

How to build hemadoc, test it and send a change.

## Set up

You need Git, Clang 16 or newer, lld, Bun 1.4 or newer, Chromium, and Blood 0.0.25:

```sh
scripts/install-blood      # downloads it, checks its SHA-256, installs under ~/.blood
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch            # the packages in package.lock
scripts/gate
```

If you had another version of Blood, run `blood toolchain default 0.0.25` after the second line. Do not run `blood pkg update`, as the error message says: it would change `package.lock` to your version.

Blood keeps packages and its build cache in your user cache folder, not in the checkout; `BLOOD_CACHE_DIR` moves them.

The gate uses Chromium, and CI also runs the site test in Firefox. To run it in Firefox or Safari yourself, build the binary and run `HEMADOC_BROWSER=firefox scripts/test-site.mjs dist/hemadoc`, or `safari`.

CI runs the gate on Linux x86-64, Linux arm64 and macOS with Apple silicon. On macOS, also install `lld` and `coreutils` with Homebrew. Blood has no build for Intel Macs.

If a link step reports `TLS definition ... mismatches`, set `BLOOD_CPU=generic`.

## Move to another Blood release

Twice a day the [Blood workflow](.github/workflows/blood.yml) looks for a newer release and opens a pull request that moves to it. Read the release notes there before you merge, and push what breaks to that branch. Closing the pull request skips the version. When the update itself fails, the workflow run is red.

By hand, with `gh` logged in:

```sh
scripts/update-blood 1.2.3   # scripts/install-blood, package.lock, the version in this file
```

It does not try the known problems again: see [the recipe](wiki/changes.md#move-to-another-blood-release).

## Layout

| Folder | Holds | May use |
|---|---|---|
| `content/` | The versioned contract, `content.json` | nothing |
| `core/` | Markdown, links, snippets, navigation. No I/O of its own | `content` |
| `theme/` | HTML, CSS and JavaScript of the built-in presets. After editing `theme/assets/`, run `scripts/embed.mjs` | `content` |
| `app/` | Command line, git, disk | all of them |
| `playground/` | The engine of the playgrounds in the docs: the check of a `hemadoc.toml`, for the browser. `scripts/playground` makes the files that are not in git | `content`, `core`, `theme` |
| `examples/` | Example themes. The Blood one is a member of the workspace | `content` |
| `skills/` | The skill that teaches a user's agent to use hemadoc. Name only what exists: the gate checks it | |
| `scripts/` | The gate and its parts | |
| `wiki/` | Decisions, lessons, status | |

Each folder declares the third column in its `package.blood`. Blood does not enforce it yet, so `scripts/test-boundaries.mjs` does.

## Work on a change

1. Write a failing test, then the smallest code that passes it. `blood test` is the fast loop; `blood test -k NAME` runs some.
2. Run `scripts/gate`. CI runs the same script.
3. Commit with [Conventional Commits](https://www.conventionalcommits.org/) and open a pull request: the problem, the solution, pictures of what someone can see, then how you checked it. The [pull-request skill](.agents/skills/pull-request/SKILL.md) shows how to make them.

Changing `content.json` in a way that breaks a theme needs a new `SCHEMA` number and a note in the wiki.

How fast and light hemadoc is beside other tools, and how to measure it again: [docs/performance.md](docs/performance.md).

## Report a security problem

Repository contents are treated as hostile. If you get script into a page, a file out of the output directory or a file into the site that is not tracked, please report it privately through the repository's Security tab.
