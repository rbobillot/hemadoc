# Preview

```sh
hemadoc serve              # http://127.0.0.1:4000/
hemadoc serve --port 0     # any free port
```

It builds the site, serves it to this machine, and watches the repository. Save a page, a quoted code file, the logo, the CSS or `hemadoc.toml`, and the open page reloads. `--root`, `--config`, `--repository` and `--revision` work as in a build. Ctrl+C stops it.

- The build report is printed on each rebuild. When a build fails, the last good site stays and the error is printed.
- Only files that git tracks are on the site. Run `git add` on a new page to see it.
- A snippet has no source link while its file differs from the revision that links open, because the link would show other lines. After an edit, the commit brings the link back, unless `--revision` names another one.
- The first build must succeed, and the preset `none` has no pages to preview.

## What it exposes

The site stays in memory: nothing is written, and a request can only get a file of the site. Other machines can't connect. Other websites open in your browser can't read the preview.

The preview adds one small script to each page, to reload it. A normal build never has it.
