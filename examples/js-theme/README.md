# A theme in JavaScript

One file, no dependency. It reads `content.json` and writes a page per document. It works from the [`parts`](../../docs/content-json.md#parts) of each page: it wraps each section in a `<section>`, and writes `search.json` with the plain text of each.

While you write your theme, from the root of this repository:

```sh
hemadoc preview --theme "node examples/js-theme/build.mjs"
```

Save the theme, a page or `hemadoc.toml`, and the open page reloads. See [preview](../../docs/preview.md#your-own-theme).

To build the site, tell hemadoc to write the content and no HTML, in `hemadoc.toml`:

```toml
[theme]
preset = "none"
```

Then draw the site:

```sh
hemadoc build
node examples/js-theme/build.mjs _site
```

A theme with a framework works the same way: read `_site/content.json` where your build loads its data. [The contract](../../docs/content-json.md) describes every field.
