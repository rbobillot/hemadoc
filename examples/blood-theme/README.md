# A theme in Blood

A small program that reads `content.json` and writes a page per document. It uses the `hemadoc.content` package and nothing else of hemadoc. You need [Blood](../../CONTRIBUTING.md#set-up).

While you write your theme, from the root of this repository:

```sh
hemadoc serve --theme "blood run hemadoc.example_theme.main --"
```

Save the theme, a page or `hemadoc.toml`, and Blood compiles it again and the open page reloads. See [preview](../../docs/preview.md#your-own-theme).

To build the site, set `preset = "none"` under `[theme]` in `hemadoc.toml`, then:

```sh
hemadoc build
blood run hemadoc.example_theme.main -- _site
```

## Your own repository

Copy `package.blood` and `main.blood` from a release, and take the contract from the same one, in `package.blood`:

<!-- x-release-please-start-version -->

The files to copy are in [examples/blood-theme at v0.6.0](https://github.com/rbobillot/hemadoc/tree/v0.6.0/examples/blood-theme).

```blood
deps: [Dep { name: "hemadoc.content", source: .Git { url: "https://github.com/rbobillot/hemadoc", tag: "v0.6.0", path: "content" } }]
```

<!-- x-release-please-end -->

Then run `blood pkg lock` in that folder. [The contract](../../docs/content-json.md) describes every field.
