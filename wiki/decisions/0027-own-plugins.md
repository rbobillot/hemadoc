---
kind: decision
description: How a project adds a plugin from a folder, what trust it needs, and how a theme finds its files.
paths: [core/config.blood, core/site.blood, content/content.blood, theme/theme.blood, examples/plugin]
checked: 6f7f47e
---

# 27. A plugin of the project is a folder, and needs the switch for scripts

**Context.** [Issue 144](https://github.com/rbobillot/hemadoc/issues/144), after the built-in plugins ([decision 26](0026-built-in-plugins.md)). A component of a project's own was a script in `theme.scripts`, loaded on every page, with `html.keep` for its attribute.

**Decision.**

- A key of `[plugins]` other than `tabs` and `chart` is the name of a plugin, and its value a folder of the repository that holds `plugin.js` and maybe `plugin.css`. The two file names are the contract.
- The name is `a-z`, digits and `-`, and its `data-` name must not be reserved.
- A folder is named once: under two names it is an error, like a script listed twice. A page that used both would run the script twice.
- It is code of the repository, so it needs `--allow-scripts`, like `theme.scripts`. Without it the plugin is off as a whole, so the page is as plain as without it. A wrong configuration is an error all the same, so that a build without the switch finds it. A tracked file that is missing on disk, or behind a link by now, is an error only when it is copied, as for scripts ([decision 19](0019-own-scripts.md)).
- The files are tracked files, with no link on the way. A `plugin.css` that is there but not tracked, or is a link, is an error: left out in silence, it would look like a broken style.
- When on, the name is treated like that of a built-in plugin, and a page loads the files after the built-in ones.
- Only the files of a plugin that a page uses are published.
- `content.json` gets an optional `plugins` list of `name`, `script` and `style`. Schema 1 stays: a theme that does not know it shows the plain Markdown.

**Not chosen.**

- A `plugin.toml` in the folder. There is nothing to say in it yet.
- Plugins from an address or a package. A build would download and trust code.
- Running a program of the plugin during the build.
- The files in `theme.scripts`, so that no field is new. Every page would load them.
- A style without the switch. The plugin would be half on.

**Consequences.** A custom theme loads the files from `plugins`. A plugin's script and style choose where they act: the example looks in the article only, as the built-in ones do, because a slot can keep the name.

**Evidence.** The tests about a plugin of the project in `core/config_tests.blood`, `core/site_tests.blood`, `content/content_tests.blood`, `scripts/test-cli`, `scripts/test-serve.mjs` and `scripts/test-site.mjs`. A build with the binary of before and of after gave the same bytes for the site of this repository, for its wiki and for a project with both built-in plugins.
