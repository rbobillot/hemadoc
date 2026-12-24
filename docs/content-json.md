# content.json

Everything a theme needs, in one versioned file at the root of the site. `hemadoc content` prints it.

`schema` is `1`. It changes when a field changes meaning or goes away, so check it first. New fields can appear at any time: ignore the ones you do not know.

Only `html` fields hold HTML, already sanitised. Escape every other text.

| Site | |
|---|---|
| `schema` | Version of this format |
| `generator` | Name and version of the tool |
| `title`, `description` | Of the site |
| `repository` | `url` on GitHub and `revision` that links are pinned to. Both empty when unknown |
| `home` | `page`: id of the page to show on the landing page. `start`: a link with `label` and `href`, or null. `cards`: each with `title`, `text` and `href` |
| `navigation` | Sidebar groups: `title` and `items`, in reading order. See below |
| `pages` | See below |
| `assets` | Images and the custom stylesheet, copied to the site: `source` in the repository, `path` in the site. They differ when a name starts with a dot: `.github/logo.png` becomes `dot-github/logo.png` |
| `checks` | The build report: `severity` (`info` or `warning`), `code`, `page`, `message` |
| `theme` | `preset` and `options` from the configuration, as `key` and `value`. The options `logo` and `css` are paths in the site |

Links in `home` start from the site root.

| Item | |
|---|---|
| `page` | The `id` of the page |
| `title` | What the menu calls it: its `label`, or the title of the page |
| `icon` | Path in the site of an image to draw beside it, among the `assets`, or empty |
| `group` | Name of a subgroup, or empty. Items in a row with the same name form it |

A page matched by `unlisted` is in `pages` and in no section.

| Page | |
|---|---|
| `id` | Stable name: the path without `.html` |
| `path` | Where to write the page. Links inside `html` rely on it |
| `title`, `description` | Plain text |
| `source`, `source_url` | The Markdown file, and its pinned link or an empty text |
| `html` | The article without its title |
| `headings` | `level`, `id` and `text`, in order |
| `snippets` | See below |
| `text` | The article as plain text without code, for search |

A code block appears in `html` as `<hd-snippet data-id="s1"><pre><code>...</code></pre></hd-snippet>`. Replace it with your own markup, or leave it: it shows the code.

| Snippet | |
|---|---|
| `id` | Matches `data-id` |
| `language` | First word after the fence, or empty |
| `code` | The exact text, for a copy button |
| `html` | The same text, highlighted with `tok-` classes |
| `source` | Null, or `kind`, `path`, `start`, `end` and `url`. `kind` is `exact` for the same lines and `example` for a mapped, fuller version |
| `reason` | Why there is no source, or empty |

The classes are `tok-keyword`, `tok-string`, `tok-comment`, `tok-number`, `tok-type`, `tok-function`, `tok-property`, `tok-variable`, `tok-constant`, `tok-operator`, `tok-punctuation`, `tok-addition`, `tok-deletion` and `tok-info`.
