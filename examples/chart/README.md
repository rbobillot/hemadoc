# A chart from a table

A script of your own that draws a bar chart over a Markdown table. Without JavaScript, the reader keeps the table.

Copy [chart.js](chart.js) into your repository, and name it in `hemadoc.toml`:

```toml
[html]
keep = ["data-chart"]

[theme]
scripts = ["docs/chart.js"]
```

Put a `div` around the table, with a blank line on each side of the table:

```html
<div data-chart>

| Month | Litres |
|---|---|
| May | 20 |
| June | 35 |

</div>
```

Then build with [`--allow-scripts`](../../docs/themes.md#add-your-own-scripts):

```sh
hemadoc build --allow-scripts
```

Each row has a label and a number of zero or more. A table with anything else stays a table. The chart shows the text of the cells, without their links and images, and a link to an `id` inside the table leads nowhere once the chart is drawn.
