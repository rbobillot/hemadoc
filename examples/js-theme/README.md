# A theme in JavaScript

One file, no dependency. It reads `content.json` and writes a page per document.

Tell hemadoc to write the content and no HTML, in `hemadoc.toml`:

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
