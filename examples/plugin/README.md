# A plugin of your own

A timeline: a list with a line and dots, and a button that turns its order around. Without JavaScript, the reader keeps the list as written.

A plugin is a folder with two files, and the second is optional:

- [plugin.js](plugin.js), the script;
- [plugin.css](plugin.css), its style.

Copy them into a folder of your repository, such as `docs/plugins/timeline/`, commit them, and name the folder in `hemadoc.toml`. The key is the name of the plugin:

```toml
[plugins]
timeline = "docs/plugins/timeline"
```

A page asks for it with a `div` around ordinary Markdown, with a blank line on each side of the list:

```html
<div data-timeline>

- **2019** The first pump.
- **2021** It runs on sunlight.

</div>
```

The script of a plugin runs in your pages, so build with [`--allow-scripts`](../../docs/plugins.md#your-own-plugin):

```sh
hemadoc build --allow-scripts
```
