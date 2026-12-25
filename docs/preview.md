# Preview

`hemadoc serve` shows a repository's site on your machine and reloads it as you edit.

It needs the program itself, [downloaded](../README.md#download-the-program) or built: it does not work in Docker.

```sh
hemadoc serve              # http://127.0.0.1:4000/
hemadoc serve --port 0     # any free port
```

It builds the site, serves it to this machine, and watches the repository. Save a page, a quoted code file, the logo, the CSS, `hemadoc.toml` or a [generated page](configuration.md#generated-markdown), and the open page reloads. `--root`, `--config`, `--repository` and `--revision` work as in a build. Ctrl+C stops it.

- [Scripts of the repository](themes.md#add-your-own-scripts) are served only with `--allow-scripts`. Read them first, above all in a repository that is not yours.
- The build report is printed on each rebuild. When a build fails, the last good site stays and the error is printed.
- Only files that git tracks are on the site. Run `git add` on a new page to see it.
- A snippet has no source link while its file differs from the revision that links open, because the link would show other lines. After an edit, the commit brings the link back, unless `--revision` names another one.
- The first build must succeed, and the preset `none` has no pages to preview without `--theme`.

## Your own theme

```sh
hemadoc serve --theme "node my-theme/build.mjs"
hemadoc serve --theme "node my-theme/build.mjs" --watch my-theme   # a theme that git does not track
```

After the preset has drawn the site, hemadoc runs the command with one more argument: the folder that holds `content.json` and the pages. The command can change them and add others. With `preset = "none"`, it draws every page. Examples are in [themes](themes.md#write-your-own).

- The command runs in your shell (`/bin/sh`), from the folder you are in, with your rights. It comes from the command line only: nothing in a repository can name one.
- It runs again after each change, and must end. What it prints is shown. When it fails, the last good site stays.
- Theme files that git tracks are watched like all others. For a theme that is outside the repository, or not yet added, name it with `--watch`. That watches a file, or a folder and all below it except dot files and `node_modules`. A link you name is followed, links inside the folder are not. Up to 10,000 files and folders are watched; hemadoc says so when there are more.
- Do not let the command write into a tracked or watched file, or it runs again and again.
- Each run gets a new temporary folder that only you can open. It is removed after the run; Ctrl+C during a run leaves it.
- Links and other special files that the command leaves in the folder are not served, and are named.
- A run fails when the command leaves more than 100,000 files and folders, a file over 64,000,000 bytes, or over 1,000,000,000 bytes in all.

## What it exposes

Without `--theme`, the site stays in memory and nothing is written. A request can only get a file of the site. Other machines can't connect. Other websites open in your browser can't read the preview.

The preview adds one small script to each page, to reload it. A normal build never has it.
