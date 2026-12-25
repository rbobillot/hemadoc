# A theme in TypeScript

One file, no dependency, no build step. It reads `content.json` and writes a page per document, like [the JavaScript example](../js-theme/README.md). Node 22.18 or newer runs TypeScript as it is; it removes the types and checks none of them.

While you write your theme, from the root of this repository:

```sh
hemadoc preview --theme "node examples/ts-theme/build.ts"
```

Save the theme, a page or `hemadoc.toml`, and the open page reloads. See [preview](../../docs/preview.md#your-own-theme).

To build the site, tell hemadoc to write the content and no HTML, in `hemadoc.toml`:

```toml
[theme]
preset = "none"
```

Then:

```sh
hemadoc build
node examples/ts-theme/build.ts _site
```

[The contract](../../docs/content-json.md) describes every field.
