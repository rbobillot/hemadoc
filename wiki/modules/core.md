---
kind: module
description: Each file of the core with its invariants, who depends on it, its traps and the tests that prove it.
paths: [core]
checked: a938613
---

# core

Turns repository files into a `Site`. It does no I/O, and [the gate checks it](../gate.md#package-boundaries): files come through the `Source` service in `core/source.blood`, answered from git by [app](app.md) and from memory by tests (`Source.Memory`). The order of the steps is in [build.md](../build.md#inside-build_site).

Everything is in one namespace, `hemadoc.core`. So tests can call `priv` functions, and small helpers are shared across files.

## Everywhere

- Offsets are bytes. Never cut text at one without checking the character boundary; `shorten` in `core/article.blood` shows how.
- Maps keyed by repository text use `std.SecureMap` with the key passed in. Tests pass a fixed key.
- `is_letter`, in `core/highlight.blood`, is true for `_` and for every byte of a non-ASCII character. `raw_html.blood`, `article.blood` and `config.blood` use it too. Add `c < 0x80` where only ASCII is right, as `is_repository_name` does.
- What a page keeps ends in `into_text` or `fitted`, in `core/text.blood`. `text_of` and `clone` can take twice the memory of the text ([why](../blood-issues.md)); use them for what is soon dropped.
- `listed` finds a name in a list written as text. The list needs a space around every name.

## Links

`core/links.blood`. One function, `Links.resolve`, decides where each URL of an article leads. Its only caller is `link_url` in `core/article.blood`, which turns the answer into a URL, an image to publish, a jump to check, or a problem to report.

- **`files` is not `committed`.** A tracked file may be absent from the pinned revision. A link to GitHub needs `committed`; a page or an image does not.
- **Fill `pages` and `blocked` before rendering.** `Links.new` leaves both empty and `build_site` fills them. An empty `blocked` publishes unsafe SVG files.
- An `Asset` answer publishes the file. A link (not an image) to an image file goes to GitHub instead.
- The control-character check comes before the scheme check, because browsers drop those characters inside a URL.
- A leading `/` means the repository root, as on GitHub.
- A folder leads to its README or `index.md` when that is a page, else to GitHub (`page_at`).
- `own_page` turns a full GitHub URL of this repository into a link to the page. Only links, only for the built revision, `main`, `master` or `HEAD`, and never for a line (`#L10`) or a URL with `?`. When in doubt the URL stays as written. The built revision is compared first, because a tag can be named `main/x`. Test: `GitHub links to the repository's own documents become links to pages`.

- `Links.named` is the second way to a page, for `[[page]]` ([decision 13](../decisions/0013-page-name-links.md)). It looks the name up in `names` and `paths`, which `Links.new` fills with every tracked document, published or not. `pieces_of` in `core/article.blood` finds the brackets in the text that waits in `run`: the parser cuts that text at brackets, so every other event writes it first (`write_run`). `literal` counts the open elements in which a name is no link: walking `open` for each text took quadratic time.

- A link whose path is not tracked and does not end in `.md` is looked up like a `[[page]]`, at the end of `resolve` ([decision 35](../decisions/0035-wiki-links.md), [37](../decisions/0037-links-as-github-finds-them.md)). It comes after `page_at` and the folder check, so an existing path wins.

- `anchors` holds the links that differ from an id only in case. `find_other_case` in `core/site.blood` fills it once every page is written, and those pages are then rendered again, where `in_its_case` reads it. Case only means lower case: `folded` is for names, and takes long on a run of accents.

- `Links.embedded` finds the picture of `![[name]]` in `images`, and publishes it through `Links.image`, as `![](…)` does. `pieces_of` asks it before `named`; a picture gives a heading no words ([decision 36](../decisions/0036-wiki-pictures.md)).

Also here: `is_image`, `pinned_url` and `is_safe_svg`, used by `core/site.blood`. Tests: `core/links_tests.blood`; with a whole site, `a link never opens a file its revision does not hold` and `a link to a heading that does not exist is reported`.

## Article

`core/article.blood` turns the events of `pkg/md` into HTML.

- **`without_comments` runs first** ([decision 14](../decisions/0014-obsidian-comments.md)), for the page here and for the copy in `published_markdown`. Anything new that shows a document's text must start from it. It is in `core/comments.blood`.
- **`with_line_feeds` runs before both**, in `core/site.blood`: a CR that ends a line alone becomes LF, because offsets and front matter count LF only. CRLF stays as it is. The line numbers of the report count such a CR as a line.
- **One stack, `open`, holds Markdown and raw elements.** `close_raw` stops at the first Markdown element, so a raw end tag cannot leave its container. Every element you write must be pushed on it, as `open_tag` does, or the page can end unbalanced. `close_all` closes the rest.
- Emphasis and links remember their depth in the stack, because a raw tag may have closed them already (`close_inline`).
- **Only one heading is lifted** as the title. The rules (front matter, raw `<h1>`, centred headers) are in `heading` and `close_raw_tag`. Test: `only one heading becomes the title, and no words are lost`.
- `open` also carries what folds need: push and pop only through `push_open`, `close_top` and `unlink`, which keep `inline`, the count of elements that stop a fold from being cut.
- **`MAX_MARKED` limits what each heading and each code block of one page costs** ([numbers](../performance.md#one-page-of-4-mb)). Past it, `heading` writes a bare `<h2>` and `fence` a bare `<pre>`: no entry in `headings` or `fences`, no cut, no slug. Raw headings then get no anchor either, because their number would differ from GitHub's and a link could lead to the wrong one. What follows belongs to the last section that has an id. Tests: `headings past the limit are drawn without an anchor, and that is said once`, the same for code blocks, `a link to a heading past the limit is reported`, and the size of two hostile sites in `scripts/test-cli`. Anything new that is kept once per heading or block must stay behind this limit.
- Placeholders are numbered `s1`, `s2` in order, and `build_site` matches fences to snippets by that order. An author cannot write one, since `hd-snippet` is not an allowed tag.
- `keep_footnotes` parses the document twice, on purpose. Scanning for fences instead broke code blocks ([lessons.md](../lessons.md)). It only makes the words stay; `core/footnotes.blood` then draws notes from them.
- Fence lines count from the start of the file, front matter included. `LineCounter` only moves forward.

Tests: `core/article_tests.blood` and `scripts/test-fuzz.mjs`.

## Footnotes

`core/footnotes.blood` ([decision 34](../decisions/0034-footnotes.md)). Only `render_article` draws notes: the published Markdown and `hemadoc mcp` see what the author wrote.

- A note is written where it stands, and a mention is one placeholder byte in `out` with an `Insert`. `settle_notes` runs after `close_all`: it numbers the used notes, moves them to the end and moves every offset of `cuts` and `unlinked`. The byte, not the offset alone, tells a mention before a cut from one after it.
- A note moves only when it takes nothing with it: no part, heading or code block started in it (`marks`), and it closed nothing from before it and left nothing open (`broke`, `depth`). Else it stays as written and its mentions are text. A fuzz run found each of these.
- A raw `<li>`, `<dt>` or `<dd>` in a note is judged from where the note starts (`start_item`), since the note leaves what is open around it.
- `read_notes` parses the body before it is written, when `can_hold_notes`. A name is a note only with a definition at the top and a mention in text. It reads inlines as the writer does (`read_mentions`): change both together.
- Indented blocks are moved left before writing, unless they hold something else: then the name is left out of the index. A definition right after such a block gets a blank line, and `lines` follows, so that the report still names the right lines.
- A page with a lone definition keeps its bytes. Tests: `core/article_tests.blood`.

## Raw HTML

`core/raw_html.blood` is the allow-list. It has no test file of its own; its tests are in `core/article_tests.blood`. Recipes: [changes.md](../changes.md#allow-an-html-attribute).

- A tag that is not allowed vanishes and its text stays. A tag in `DROPPED_TAGS` takes its content with it, but only inside a block of HTML. Within a paragraph the parser hands over one tag at a time, so the content stays, escaped.
- Attribute values are decoded before they are judged, and escaped again when written. Judge the decoded value.
- With `html.keep`, `class` and `data-` attributes pass without the reserved names ([decision 17](../decisions/0017-kept-attributes.md)). A raw `h1` has one `class`: `hd-h1`, then the author's.
- The name of a plugin that is on passes on an element written as `div`, without a value, and nowhere else, whatever `html.keep` says. `Writer.used` notes it for `Page.plugins` ([decision 26](../decisions/0026-built-in-plugins.md)). `render_slots` passes no plugin.
- `playground` takes a folder, not `true` (`PLAYGROUND`, `core/config.blood`). `build_docs` turns the name on only when `playground_files` returns files, so only with `allow_scripts`, and `add_playground` publishes them when a page uses it ([decision 29](../decisions/0029-playground.md)).
- `awesome` is no name in that list either: its value is a page (`AWESOME`, `core/config.blood`). `build_docs` refuses one that is no page of the site, and adds the name to that page's `Page.plugins` with `with_built_in` ([decision 31](../decisions/0031-awesome-lists.md)).
- `mermaid` is no name in that list: `build_docs` draws the blocks with `draw_diagrams`, `core/diagrams.blood`, before `link_snippets`, and adds the name to `Page.plugins` of a page with a picture ([decision 28](../decisions/0028-diagrams.md)).
- A raw `<a>` that is open at a code block never was a link: `unlink` takes its start tag out, also from outside a list or a quote, and keeps its id on a `<span>`. Its element leaves the stack, so nothing closes it.
- `<h1>` and `<center>` are written as `<div>`. `close_raw_tag` must map the end tag the same way.
- An image without a usable source shows its `alt` text.

## Snippets

`core/snippets.blood` finds copies; `link_snippets` in `core/site.blood` uses it and gives the reasons listed in [report.md](../report.md#why-did-my-snippet-get-no-link).

- A link is a claim. Two places are no proof, so the matcher counts places instead of stopping at the first. A file that cannot be searched must be reported.
- Files are scanned one at a time, so memory follows the documentation and not the repository.
- A place found on disk counts only if `Source.is_pinned` says the file equals the committed one.
- `link_snippets` settles all findings, then frees the matcher, then highlights. The matcher holds every line it looked for, and highlighted code is larger than the code.
- `[[example]]` mappings are checked in every build, even when no link is possible.

Tests: `core/snippets_tests.blood`, and `no proof, no link, and the report says why`.

## Site

`core/site.blood` makes the decisions that need the whole repository: pages, sidebar, landing page, published files, checks.

- Without `include`, `is_default_page` chooses: READMEs outside vendored, generated and test folders, everything under `docs/` or `doc/`, and a few root files. Hidden folders and `node_modules` never count. `include` replaces that choice, and `exclude` applies to both.
- A root `Home.md` takes `index.html` when no tracked file at the root would be `index.html`, and `page_at` then takes it for the root's page ([decision 35](../decisions/0035-wiki-links.md)).
- Without `include`, a repository that `is_wiki_repository` is read whole instead ([decision 36](../decisions/0036-wiki-pictures.md)).
- READMEs are chosen first, so they win an output path over `index.md` ([decision 5](../decisions/0005-output-paths.md)).
- An asset is published only if a page uses it as an image, or `logo`, `css` or a sidebar `icon` names it. The configured ones go through `add_named_file`.
- `read_entries` in `core/config.blood` flattens a subgroup into entries that carry its name, so nothing after it sees a tree. A page both listed and matched by `unlisted` is an error, because one of the two would be silently ignored.
- Entries and `unlisted` patterns are both as many as the configuration likes, so `navigation_of` matches the patterns once per page, never once per entry (`a long sidebar and many unlisted patterns take linear time`). A group name is limited because every entry carries it.
- `asset_path` in `core/text.blood` names the copy: a leading dot becomes `dot-`, because hosts leave dot names out. `Links.resolve`, `assets`, `scripts` and the `logo` and `css` options must all go through it. A file that already has the new name stops the build in `check_paths`. The Markdown copies keep the author's text, so a relative image link to a dot folder in them leads nowhere on the site.
- `build_docs` moves the title, description, headings, text, HTML, parts and code out of each article. After that loop they are empty there: `agent_files` gets the pages for those.
- `page_id` cuts five bytes, because every page path ends in `.html`.

- `[slots]` files are no pages: `choose_pages` passes over them. `render_slots` renders each once, for `SLOT_PAGE`, a page one folder deep in a folder that no file can have, and `cut_at_root` cuts the HTML where the path to the root goes ([decision 25](../decisions/0025-slots.md)). Anything new that writes an address into an article must write it with `relative_url`, in `href`, `src` or `srcset`, or a slot gets it wrong. Their links are checked and count for `page-unlinked`, and their images are published.

Tests: `core/site_tests.blood`.

## Search and read for agents

`core/lookup.blood` ([decision 33](../decisions/0033-mcp.md)). A `Shelf` is built from the site and the files of `build_docs`; `search` and `read` answer from it.

- A section starts at a byte of `TextFile.marks`, one for each of `Page.headings`. `published_sections` moves each by what was cut before it. Never find headings in the Markdown again: the ids must be those of the site.
- Both the pages and the question are hostile. Every answer is at most `MAX_ANSWER`, and `MAX_WORD` bounds the folding of a word, which sorts its combining marks in quadratic time.
- Repository text goes in `Reply.body` only. `note` stands outside the marks.

Tests: `core/lookup_tests.blood`.

## Files for agents

`core/graph.blood` ([decision 10](../decisions/0010-files-for-agents.md)). `render_article` records each link, file, inline code and snippet with its line and section; `agent_files` only turns that into records. What the page does not show must not be an edge.

- `core/published.blood` must not read Markdown on its own. Inline HTML has no position in the parser's events, so `html_starts` asks the parser again when the same bytes occur elsewhere. A definition is what the parser gives no block for, and `unused` asks it which ones a link reaches.
- A change to `markup_at` changes both the page and the copy.

Tests: `core/graph_tests.blood`.

## Smaller files

- `core/config.blood`: `hemadoc.toml` and globs. An unknown key is an error, except under `[theme]`, which the theme judges. The glob matcher has one restart point, so a hostile pattern stays cheap.
- `core/text.blood`: slugs and paths. `slug` must equal GitHub's anchors (`slugs match GitHub`, `a heading written as HTML has the anchor GitHub gives it`, the same for Markdown). GitHub makes a dash of every space, also at the ends and in a row, and drops tags, line breaks and tabs without a trace. So pass `slug` the text before `squeeze`: `## <img> Features` is `-features`. Where the page shows two texts apart but GitHub joins them, as at a `<br>`, the text holds a `GAP`: a space for readers, nothing for `slug`. `is_safe_path` guards output paths and every disk read in `app/`.
- `core/unicode.blood`: generated by `scripts/unicode.mjs` from the Unicode data file, for `decomposed` in `core/text.blood`. Never edit it. The gate does not regenerate it, because the data file is not in the repository.
- `core/highlight.blood`: must return the text it was given, escaped, with only `tok-` spans added (`highlighting never changes the code`).
