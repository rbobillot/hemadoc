# Preview

`hemadoc preview` shows a documentation site on your machine and reloads the open page when it changes: the site of your repository, or any folder that holds a built one.

It needs the program itself, [downloaded](../README.md#download-the-program) or built: it does not work in Docker. `hemadoc serve` is the same command.

```sh
hemadoc preview              # this repository's site, at http://127.0.0.1:4000/
hemadoc preview --port 0     # any free port
hemadoc preview public       # a site that is already built, by any tool, on a port of its own
```

## This repository

Without a folder, it builds the site, serves it to this machine, and watches the repository. Save a page, a quoted code file, the logo, the CSS, `hemadoc.toml` or a [generated page](configuration.md#generated-markdown), and the open page reloads. `--root`, `--config`, `--repository` and `--revision` work as in a build. Ctrl+C stops it.

- [Scripts of the repository](themes.md#add-your-own-scripts) are served, and [your own plugins](plugins.md#your-own-plugin) and the [playground](plugins.md#playground) are on, only with `--allow-scripts`. Read them first, above all in a repository that is not yours.
- The build report is printed on each rebuild. When a build fails, the last good site stays and the error is printed.
- Only files that git tracks are on the site. Run `git add` on a new page to see it.
- A snippet has no source link while its file differs from the revision that links open, because the link would show other lines. After an edit, the commit brings the link back, unless `--revision` names another one.
- The first build must succeed, and the preset `none` has no pages to preview without `--theme`.

## A built site

```sh
hemadoc preview public
hemadoc preview public --base /bluebird/                # a site made to live below a path
hemadoc preview site --run "mkdocs build"               # build it first, and after each change
hemadoc preview site --run "make site" --watch theme    # watch files that git does not track, too
```

The folder is served as it is: it needs no git repository and no `hemadoc.toml`, and nothing is written in it. Requests are answered as GitHub Pages answers them:

- `/guide` finds `guide.html`, and `/docs` goes to `/docs/` when `docs/index.html` exists.
- A missing page shows the site's own `404.html`.
- When the folder has no `index.html` at its top, `/` lists its pages, up to 1,000 of them.

Each folder gets a port of its own between 4001 and 4999, the same each time, and the address is printed. So a browser keeps two sites apart, unless two folders happen to get the same port, about once in 1,000. A `FOLDER` that is a link gets the port of the folder behind it.

`--port` chooses one instead. Never give a site you do not trust a port that another site uses: its scripts can read that other site, in some browsers even after you closed its tabs.

The page reloads once the files stop changing for a moment. A build that pauses can be shown half done; with `--run`, hemadoc waits for the end of the build. When the folder disappears or is empty, the last good site stays.

- Links, special files and names that start with a dot are left out, at every level. So are names that are not UTF-8, which are reported. A link you name as the folder itself is followed.
- A file that changes all the time, such as a log, keeps the page from reloading.
- A folder can hold 100,000 files and folders, 64,000,000 bytes in a file and 1,000,000,000 bytes in all. Above that, hemadoc says so.
- The whole folder is kept in memory, and read again after a change; for a moment both versions are there.
- A large folder is looked at less often, so a change takes longer to show: about 3 s for 100,000 files.
- Byte ranges are not supported, so a long video may not let you skip ahead.
- `--theme`, `--allow-scripts`, `--root`, `--config`, `--repository` and `--revision` are about building a repository. With a folder they are an error.

### Build it with `--run`

`--run` takes a command that builds the folder. It runs in your shell (`/bin/sh`), from the folder you are in, with your rights. Only the command line can name it.

- It runs first, and again when a tracked file of the repository you are in changes, or what `--watch` names. Without a repository, name what it reads with `--watch`.
- Nothing inside the folder starts it, so what it writes there is safe. Do not let it write into another watched file, or it runs again and again.
- The folder is read when the command has ended, so it must wait for all that it starts. No request is answered while it runs.
- A `FOLDER` that is a link which the command moves can start it again and again.
- It can print 128 MiB on each of its two outputs. Above that, it fails.
- When it fails at the start, the preview stops. When it fails later, the error is printed and the last good site stays.

## Your own theme

```sh
hemadoc preview --theme "bun my-theme/build.mjs"
hemadoc preview --theme "bun my-theme/build.mjs" --watch my-theme   # a theme that git does not track
```

After the preset has drawn the site, hemadoc runs the command with one more argument: the folder that holds `content.json` and the pages. It holds `content.json` whatever the preset; a [build writes it with a preset only when asked](configuration.md#contentjson). The command can change them and add others. With `preset = "none"`, it draws every page. Examples are in [themes](themes.md#write-your-own).

- The command runs in your shell (`/bin/sh`), from the folder you are in, with your rights. It comes from the command line only: nothing in a repository can name one.
- Some programs run code of the folder they start in. Bun reads its `bunfig.toml` and `.env`, for example. That is no matter in your own repository. To preview one you do not trust with a theme kept elsewhere, use `--theme "bun --config=/dev/null --no-env-file /path/to/theme.mjs"`.
- It runs again after each change, and must end. What it prints is shown, up to 128 MiB on each of its two outputs; above that, it fails. When it fails, the last good site stays.
- Theme files that git tracks are watched like all others. For a theme that is outside the repository, or not yet added, name it with `--watch`. That watches a file, or a folder and all below it except dot files and `node_modules`. A link you name is followed, links inside the folder are not. Up to 10,000 files and folders are watched; hemadoc says so when there are more.
- Do not let the command write into a tracked or watched file, or it runs again and again.
- Each run gets a new temporary folder that only you can open. It is removed after the run; Ctrl+C during a run leaves it.
- Links and other special files that the command leaves in the folder are not served, and are named.
- A run fails when the command leaves more than 100,000 files and folders, a file over 64,000,000 bytes, or over 1,000,000,000 bytes in all.

## What it exposes

The site stays in memory, and hemadoc writes nothing but the throwaway folder of a `--theme`. A request can only get a file of the site. Other machines can't connect. Other websites open in your browser can't read the preview.

A browser keeps what a site stores (local storage, databases, its cache) by address, so the next site on the same port can read it, and cookies are shared by every port of 127.0.0.1. A site that sets very many cookies makes every later preview answer "Request Header Fields Too Large": clear the cookies of 127.0.0.1.

The preview refuses to give out a service worker, which would stay and answer for a later site. One that another tool left on the same port still answers: remove it in the browser, or choose another `--port`.

The preview adds one small script to each page, to reload it. A normal build never has it.
