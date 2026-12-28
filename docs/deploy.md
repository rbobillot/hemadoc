# Deploy

hemadoc writes plain files, so any static host works.

## GitHub Pages

In the repository, open **Settings**, then **Pages**, and choose **GitHub Actions** as the source. Then add `.github/workflows/docs.yml`:

<!-- x-release-please-start-version -->

```yaml
name: Docs
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
jobs:
  docs:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deploy.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: rbobillot/hemadoc@v0.19.0
      - uses: actions/upload-pages-artifact@v5
        with:
          path: _site
      - id: deploy
        uses: actions/deploy-pages@v5
```

The action runs the image of its own version, for x86-64 and arm64.

To check pull requests without deploying, run the first two steps with `strict: true`:

```yaml
      - uses: rbobillot/hemadoc@v0.19.0
        with:
          strict: true
```

<!-- x-release-please-end -->

The upload action leaves out every file and folder whose name starts with a dot. So that images in `.github/` still show, hemadoc publishes them in `dot-github/`, and does the same for every image, `logo` or `css` with such a name in its path. A page that you `include` from such a folder keeps its path, so it is missing on GitHub Pages.

| Input | Default | Meaning |
|---|---|---|
| `root` | `.` | Directory of the checked-out repository |
| `out` | `_site` | Directory to write |
| `config` | `hemadoc.toml` | Configuration file |
| `revision` | the tag or commit being built | What source links are pinned to |
| `strict` | `false` | Fail when the report has a warning |
| `allow-scripts` | `false` | Publish the [scripts of the repository](themes.md#add-your-own-scripts) and turn on [your own plugins](plugins.md#your-own-plugin) and the [playground](plugins.md#playground) |

### Scripts of your own

A repository can name its own scripts, and they are on the site only with `allow-scripts: true`. Such a script can do anything on the origin of the site. On GitHub Pages all project sites of one owner share it.

The recipe above runs only for what is on `main`, so it can publish the scripts you reviewed:

<!-- x-release-please-start-version -->
```yaml
      - uses: rbobillot/hemadoc@v0.19.0
        with:
          allow-scripts: true
```
<!-- x-release-please-end -->

Leave it off where you build pull requests. On the event `pull_request`, GitHub runs the workflow as the pull request has it, so its author can also turn the input on. Look at changes to `.github/workflows/` before you let such a run publish a preview.

### Generated Markdown

With a [`[content]` overlay](configuration.md#generated-markdown), run your tool between the checkout and hemadoc, in the publishing job and in the check on pull requests:

<!-- x-release-please-start-version -->
```yaml
      - uses: actions/checkout@v7
      - run: ./scripts/run-examples build/docs   # your own tool
      - uses: rbobillot/hemadoc@v0.19.0
```
<!-- x-release-please-end -->

The tool runs with the rights of the job. On pull requests from strangers, give that job `contents: read` only and no secret.

## Docker

<!-- x-release-please-start-version -->

```sh
docker run --rm -v "$PWD:/repo" -u "$(id -u):$(id -g)" ghcr.io/rbobillot/hemadoc:0.19.0
```

<!-- x-release-please-end -->

The site is in `_site`. The tag `latest` is the last release, and `main` is for trying changes before a release.

The other commands work the same way: add `check` at the end, for example. `preview` does not, because it answers only its own machine, which here is the container.

## Netlify, Cloudflare Pages and others

Build the site in GitHub Actions as above, then upload `_site` with the host's own action or command.
