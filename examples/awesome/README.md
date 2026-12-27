# Facts for an awesome list

This example writes `awesome.json`, the stars, last commit, licence and archived flag of each repository that a list links to. hemadoc shows them beside each entry and sorts by them: see [awesome lists](../../docs/plugins.md#awesome-lists). The build itself asks GitHub nothing.

```toml
[plugins]
awesome = { page = "README.md", facts = "awesome.json" }
```

## Run it

Copy [refresh.mjs](refresh.mjs) into the repository of your list. It needs [Bun](https://bun.sh) and a token, and no dependency:

```sh
GITHUB_TOKEN=... bun refresh.mjs README.md awesome.json
git add awesome.json
```

- It reads every address of the form `https://github.com/owner/repo`, with or without `.git`, a last `/` or a `#part`. Other addresses get no facts. In a link, the address is taken whole; a bare one ends before the punctuation after it, `_` too, as in Markdown. `\_` is read as `_`.
- It asks the GraphQL API for 100 repositories a request. A repository that is gone gets no facts. One that moved gets those of its new place, under the address that your list writes. When GitHub answers that the token may not read one, or reads only part of one, it keeps the facts it had. GitHub may answer that a private repository does not exist: its facts then go.
- When a request fails, or `awesome.json` is there but is not a JSON object, it writes nothing and exits with status 1.
- The last commit is that of the default branch.
- `GITHUB_GRAPHQL_URL` names another API, such as that of GitHub Enterprise.

hemadoc reads `awesome.json` only as a committed file, or one that `git add` knows.

## Run it each week

Save this as `.github/workflows/refresh-facts.yml`, beside `refresh.mjs` at the root of the repository:

```yaml
name: Refresh facts
on:
  schedule:
    - cron: "17 4 * * 1"
  workflow_dispatch:
permissions: {}
concurrency:
  group: refresh-facts
jobs:
  refresh:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: oven-sh/setup-bun@0c5077e51419868618aeaa5fe8019c62421857d6 # v2.2.0
      - run: bun refresh.mjs README.md awesome.json
        env:
          GITHUB_TOKEN: ${{ github.token }}
      - run: |
          git add awesome.json
          git diff --cached --quiet && exit 0
          git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -m "chore: refresh the facts of the list"
          git push
```

It commits `awesome.json` when something changed. GitHub does not start other workflows for a commit made with this token. To publish the new facts, have the workflow of your site run after this one:

```yaml
on:
  push:
    branches: [main]
  workflow_run:
    workflows: [Refresh facts]
    types: [completed]
```
