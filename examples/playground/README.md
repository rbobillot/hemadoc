# A playground of your own

An editor for the commands of `pond`, a made-up tool for a garden pond. It finds a typo, offers the fix, and runs the commands on a pond that is only in memory. Without JavaScript, and on GitHub, the reader sees the examples as written.

The engine is one file:

- [engine.js](engine.js), in plain JavaScript.

Copy it into a folder of your repository, such as `docs/playground/`, commit it, and name the folder in `hemadoc.toml`:

```toml
[plugins]
playground = "docs/playground"
```

A page asks for the editor with a `div` around ordinary Markdown, with a blank line inside at each end:

````markdown
<div data-playground>

```sh
pond fil --litres 400
pond status
```

</div>
````

The engine is code of your repository, so build with [`--allow-scripts`](../../docs/plugins.md#playground):

```sh
hemadoc build --allow-scripts
```

## Try it

The site shows an editor here when it was built with the playground on. Each heading is an example to choose.

<div data-playground>

### Fill the pond

This command has a typo.

```sh
# The pond holds 1000 litres.
pond fil --litres 400
pond status
```

### Empty some of it

```sh
pond fill --litres 600
pond drain --litres 150
pond status
```

</div>
