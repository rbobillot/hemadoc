# Plugins

Tabs and charts from ordinary Markdown. They are part of hemadoc: nothing to install, and no script of your own to allow.

Turn on the ones you want in `hemadoc.toml`:

```toml
[plugins]
tabs = true
chart = true
```

There are these two, and each is off until you ask for it. A page loads the files of a plugin only when it uses it, and a site that uses none has none of them.

Each works on a `div` with its name, around plain Markdown. **Leave a blank line after `<div ...>` and before `</div>`**, or Markdown reads what is inside as HTML. Where there is no JavaScript, and on GitHub, the reader sees the Markdown as you wrote it.

## Tabs

<div data-tabs>

### From Markdown

Each heading becomes a tab, with all that follows it up to the next one:

````markdown
<div data-tabs>

### Linux

Run the installer:

```sh
./install.sh
```

### Windows

Open `install.exe`.

</div>
````

### For the reader

- Click a tab, or move between them with the arrow keys, Home and End.
- A link, an entry of the outline or a search result that leads into a closed tab opens it.
- The copy button and the source link of a snippet work as elsewhere.
- On paper every section is printed, with its heading.

### When it stays plain

A box keeps its plain sections when it does not start with a heading (an empty anchor may come before it), when it has fewer than two headings of that level, or when one of them has no text, such as an image alone.

</div>

The first heading sets the level: write `###` for the tabs, and `####` inside one is an ordinary heading. Headings inside a list or a quote make no tab. A tab can hold another box of tabs.

A tab shows the text of its heading, without an image that stands beside it. A heading that holds a link stays in view below the tabs too, so that the link can be used.

The headings keep their anchors, so an old link to one still works. The `#` that appears beside a heading is not shown for one that became a tab, unless the heading stays in view because it holds a link. An empty anchor in a heading or right before it, such as `<a name="linux"></a>`, opens the tab of that heading. The outline has a link to it when the heading is `##` or `###`, but the landing page has no outline.

## Chart

A table with a label and a number in each row becomes a bar chart:

<div data-chart>

| Month | Litres pumped |
|---|---|
| May | 20 |
| June | 35 |
| July | 48.5 |
| August | 41 |

</div>

```markdown
<div data-chart>

| Month | Litres pumped |
|---|---|
| May | 20 |
| June | 35 |
| July | 48.5 |
| August | 41 |

</div>
```

The numbers are digits, with a decimal part if you like: `20` or `48.5`. With anything else, such as `1,000`, `10%` or `-3`, the table stays a table. Only the first table in the `div` is drawn, and the others stay below it. The chart shows the text of the cells, without their links and images, and a link to an `id` inside the table leads nowhere once the chart is drawn.

## Limits

- The name goes on a `div` of a page. On any other element of a page, such as `center` or `td`, it is left out while the plugin is on, also when [`html.keep`](configuration.md#classes-and-data-attributes) asks for it, and the [report](check.md) says so. On a `div` it loses its value. A [banner, a footer or a line after the article](configuration.md#banner-after-the-article-and-footer) can't use a plugin: `html.keep` can keep the name there, with its value, but nothing acts on it.
- In Firefox, a link to words of a page (`#:~:text=`) does not open the closed tab that holds them. A link to a heading does.
- With `preset = "none"`, hemadoc adds no script or style. [`content.json`](content-json.md) says which plugins each page uses, and your theme draws them.
- For something else, [add your own script](themes.md#add-your-own-scripts). The [chart example](../examples/chart/README.md) shows how one is made.
