# Themes

To see each change as you make it, run [`hemadoc serve`](preview.md).

Choose a preset in `hemadoc.toml`:

```toml
[theme]
preset = "paper"
palette = "violet"
```

| Option | Values | Default |
|---|---|---|
| `preset` | `grove`: cards and dark code. `paper`: serif text, one quiet column. `none`: only `content.json`, the copied files and [the files for agents](agents.md#files-an-agent-can-read) | `grove` |
| `palette` | `green`, `violet`, `ember`, `crimson` | `green` |
| `landing` | `hero`: title, cards, then the README. `readme`: the README alone, good when it opens with a banner | `hero` |
| `logo` | An image in the repository, for the header and the browser tab | The first letter of the title; `paper` shows it in the tab only |
| `css` | A `.css` file in the repository, loaded after the preset's own | None |

Each palette has a light and a dark side. The reader's system decides, and a button in the header overrides it.

## Change the look with CSS

```toml
[theme]
logo = "docs/assets/logo.svg"
css = "docs/assets/site.css"
```

Colours are custom properties, listed at the top of [site.css](../theme/assets/site.css). To change one in both modes:

```css
:root[data-palette] { --accent: light-dark(#04506d, #7ed0e6) }
```

Class names can change between versions. Only this one file is copied: images, fonts and other stylesheets it names are not, and web fonts do not load.

## Write your own

A theme is a program that reads `content.json` and writes HTML, in any language.

- In JavaScript, start from [the example](../examples/js-theme/README.md).
- In Blood, start from the built-in themes in `theme/`. They use the `content` package only.

[The contract](content-json.md) describes the file.
