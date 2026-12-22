# Themes

Choose a preset in `hemadoc.toml`:

```toml
[theme]
preset = "paper"
palette = "violet"
```

| Option | Values | Default |
|---|---|---|
| `preset` | `grove`: cards and dark code. `paper`: serif text, one quiet column. `none`: only `content.json` and images | `grove` |
| `palette` | `green`, `violet`, `ember`, `crimson` | `green` |
| `landing` | `hero`: title, cards, then the README. `readme`: the README alone, good when it opens with a banner | `hero` |

Each palette has a light and a dark side. The reader's system decides, and a button in the header overrides it.

## Write your own

A theme is a program that reads `content.json` and writes HTML, in any language.

- In JavaScript, start from [the example](../examples/js-theme/README.md).
- In Blood, start from the built-in themes in `theme/`. They use the `content` package only.

[The contract](content-json.md) describes the file.
