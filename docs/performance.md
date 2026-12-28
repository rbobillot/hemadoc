# Performance

The same Markdown pages built by hemadoc 0.11.0 and by seven other documentation tools: build time, peak memory, size of the site and weight of a page. The rule of the comparison: every tool gives a reader search and coloured code, where it can do so by itself. Zola, VitePress, MkDocs Material and Docusaurus need one or both turned on. Docusaurus has no search built in, which favours it. Under that rule, no other tool was faster than hemadoc at any size, also with the same sidebar. [Without it](#what-the-rule-costs), Zola was faster at 1,000 pages, and with the same sidebar at 5,000 too. Each with its own default sidebar, hemadoc also wrote the smallest site at every size. It did not always use the least memory, and it does not do all that the others do.

Measured on 2026-12-26 on one machine, an AMD Ryzen 5 6600H with Linux and Docker 29.10.1. Each tool had four cores, 6 GB of memory and no network. The day after, hemadoc 0.12.0 took turns with 0.11.0 on the same machine, outside Docker, and 0.13.0 with 0.12.0: each time, from 10 to 5,000 pages, the median build times were within 7%, with the same memory and sizes within 1% from 1,000 pages up. So the numbers of 0.11.0 stay.

## 1,000 pages

9.4 MB of Markdown. Each tool with its own default sidebar: above 300 pages hemadoc lists the current section only, and most of the others list every page. [With the same sidebar](#with-the-same-sidebar) comes right after.

The "patched to list every page" row is not something you can use: hemadoc has no such option. It is a build made only for this comparison, with one constant changed, the 300 page threshold `LARGE_SITE` in [`theme/theme.blood`](../theme/theme.blood).

| Tool | Build | Peak memory | Output | One page | of it fonts | Search index on top | Fetched ahead |
|---|---|---|---|---|---|---|---|
| hemadoc | 0.54 s | 74 MiB | 48 MB | 18 kB | 0 | 0 | 0 |
| hemadoc, patched to list every page | 0.93 s | 74 MiB | 126 MB | 34 kB | 0 | 0 | 0 |
| Zola with Goyo, no search or colours (its default) | 0.48 s | 74 MiB | 222 MB | 1.2 MB | 1.1 MB | 0 | 0 |
| Zola with the Goyo theme | 2.0 s | 354 MiB | 271 MB | 1.2 MB | 1.1 MB | 0 | 0 |
| mdBook | 6.5 s | 1198 MiB | 98 MB | 364 kB | 233 kB | 0 | 0 |
| Hugo with the Book theme | 9.6 s | 503 MiB | 119 MB | 36 kB | 0 | 0 | 27 MB |
| Starlight | 18 s | 1756 MiB | 234 MB | 81 kB | 0 | 0 | 0 |
| Docusaurus | 23 s | 3082 MiB | 71 MB | 361 kB | 0 | 0 | 132 kB |
| MkDocs Material | 28 s | 86 MiB | 363 MB | 227 kB | 123 kB | 3.1 MB | 0 |
| VitePress | 66 s | 2538 MiB | 517 MB | 282 kB | 143 kB | 0 | 30 kB |

"One page" is what the browser needs to show a page, as gzip would send it: HTML, styles, scripts and fonts, from other hosts too. "Search index on top" is loaded with the page without a search; 0 means it is not. "Fetched ahead" is prefetched pages, or what a service worker fetches by itself.

Docusaurus, Starlight and Hugo keep a cache: a second build took 10 s, 12 s and 9.7 s.

Hugo is known for speed, and these 9.6 s are mostly the theme's: `hugo --templateMetrics`, in a build of 9.4 s, puts 28.0 of the 28.3 seconds spent in the page template, added up over the four cores, into the Book theme's menu, which walks the whole tree for each of the pages. With that menu emptied a build took 2.1 s. These numbers are not those of Hugo with another theme.

## With the same sidebar

The same 1,000 pages, once with every page in the sidebar of every page, and once with the sidebar limited to the section.

| Tool | Every page: build | memory | output | Section only: build | memory | output |
|---|---|---|---|---|---|---|
| hemadoc | 0.93 s, patched | 74 MiB | 126 MB | 0.54 s | 74 MiB | 48 MB |
| Zola with the Goyo theme | 2.0 s | 354 MiB | 271 MB | no option found | | |
| Zola with Goyo, no search or colours (its default) | 0.48 s | 74 MiB | 222 MB | no option found | | |
| Hugo with the Book theme | 9.6 s | 503 MiB | 119 MB | no option found | | |
| Starlight | 18 s | 1756 MiB | 234 MB | no option found | | |
| MkDocs Material | 28 s | 86 MiB | 363 MB | 13 s | 86 MiB | 63 MB |
| VitePress | 66 s | 2538 MiB | 517 MB | 29 s | 2348 MiB | 195 MB |
| Docusaurus | not measured | | | 22 s | 2979 MiB | 62 MB |

- hemadoc has no option to list every page: the number is from the patched build described above.
- The section sidebar is `navigation.prune` in MkDocs Material, and one sidebar per folder in VitePress and Docusaurus.
- Docusaurus writes only the open part of its sidebar into a page by default: its row in the 1,000 pages table, 23 s and 71 MB, is already close to the section one.
- mdBook is in neither column: one script draws its sidebar, so the pages do not hold it.

## 5,000 pages

47 MB of Markdown. 5,000 pages is hemadoc's own limit: it refuses more, where the other tools are made to go further. Not all of them got to 5,000 here.

| Tool | Build | Peak memory | Output | One page | of it fonts | Search index on top | Fetched ahead |
|---|---|---|---|---|---|---|---|
| hemadoc | 3.0 s | 366 MiB | 268 MB | 19 kB | 0 | 0 | 0 |
| hemadoc, patched to list every page | 13 s | 366 MiB | 2.4 GB | 100 kB | 0 | 0 | 0 |
| Zola with Goyo, no search or colours (its default) | 12 s | 280 MiB | 4.7 GB | 1.3 MB | 1.1 MB | 0 | 0 |
| Zola with the Goyo theme | 21 s | 1449 MiB | 4.9 GB | 1.3 MB | 1.1 MB | 0 | 0 |
| mdBook | 83 s | 5782 MiB | 494 MB | 451 kB | 233 kB | 0 | 0 |
| Hugo with the Book theme | 211 s, one run | 2256 MiB | 2.2 GB | 110 kB | 0 | 0 | 4.6 MB, unfinished |
| Starlight | 208 s, one run | 5202 MiB | 4.7 GB | 154 kB | 0 | 0 | 0 |
| MkDocs Material | 491 s, one run | 315 MiB | 8.3 GB | 309 kB | 123 kB | 15 MB | 0 |
| Docusaurus | failed: out of memory, at the 6 GB limit | | | | | | |
| VitePress | failed: JavaScript out of memory, and out of memory with a heap of 5 GB | | | | | | |

Starlight is near its end here. It built all three times in the last runs, at about 5,200 MiB, but failed every time to build again with its cache kept, and an earlier first build failed too, each time with JavaScript out of memory.

The Book theme's service worker is meant to fetch every page. At 5,000 pages it stopped after a part of them and stored nothing, so its 4.6 MB is not the whole site.

With the sidebar limited to the section, MkDocs Material built in 77 s with 314 MiB and wrote 484 MB. VitePress still ran out of memory.

## 10 pages

| Tool | Build | Peak memory | Output | One page | of it fonts | Search index on top | Fetched ahead |
|---|---|---|---|---|---|---|---|
| hemadoc | 0.009 s | 1 MiB | 0.45 MB | 17 kB | 0 | 0 | 0 |
| Zola with Goyo, no search or colours (its default) | 0.047 s | 22 MiB | 9.2 MB | 1.2 MB | 1.1 MB | 0 | 0 |
| mdBook | 0.073 s | 33 MiB | 2.1 MB | 342 kB | 233 kB | 0 | 0 |
| Hugo with the Book theme | 0.087 s | 23 MiB | 5.2 MB | 16 kB | 0 | 0 | 92 kB |
| Zola with the Goyo theme | 0.10 s | 55 MiB | 9.9 MB | 1.2 MB | 1.1 MB | 0 | 0 |
| MkDocs Material | 0.52 s | 31 MiB | 2.9 MB | 206 kB | 123 kB | 32 kB | 0 |
| Starlight | 1.8 s | 407 MiB | 1.5 MB | 60 kB | 0 | 0 | 0 |
| VitePress | 2.3 s | 342 MiB | 1.6 MB | 234 kB | 143 kB | 0 | 45 kB |
| Docusaurus | 3.0 s | 428 MiB | 1.4 MB | 199 kB | 0 | 0 | 67 kB |

## What the rule costs

What the rule turned on, taken out again: all of it where a row says "its default", else only the search.

| Tool | Pages | Build | Peak memory | Output |
|---|---|---|---|---|
| Zola with Goyo, no search or colours (its default) | 10 | 0.047 s | 22 MiB | 9.2 MB |
| Zola with Goyo, no search or colours (its default) | 1,000 | 0.48 s | 74 MiB | 222 MB |
| Zola with Goyo, no search or colours (its default) | 5,000 | 12 s | 280 MiB | 4.7 GB |
| Zola with Goyo, no search | 1,000 | 0.70 s | 102 MiB | 225 MB |
| VitePress, no search (its default) | 1,000 | 52 s | 2042 MiB | 506 MB |
| VitePress, no search, section sidebar | 1,000 | 16 s | 1863 MiB | 183 MB |
| Docusaurus, no colours for shell (its default) | 10 | 3.1 s | 429 MiB | 1.4 MB |
| Docusaurus, no colours for shell (its default) | 1,000 | 23 s | 2858 MiB | 69 MB |
| MkDocs Material, no colours (its default) | 10 | 0.48 s | 28 MiB | 2.9 MB |
| MkDocs Material, no colours (its default) | 1,000 | 26 s | 82 MiB | 362 MB |
| MkDocs Material, no colours (its default) | 5,000 | 483 s, one run | 308 MiB | 8.3 GB |

## Where hemadoc does worse

- **Zola as it comes is faster.** Without search and colours, Zola with Goyo built 1,000 pages in 0.48 s where hemadoc took 0.54. Zola lists every page in its sidebar: patched to do the same, hemadoc took 0.93 s, twice as long, and Zola with colours and without search took 0.70. At 5,000 pages Zola took 12 s against hemadoc's 3.0, or 13 with every page listed. It held as much at 1,000 pages, 74 MiB, and less at 5,000: 280 MiB against 366. hemadoc was not measured without search and colours.
- **Memory on the largest site.** With search and coloured code, MkDocs Material held 315 MiB at 5,000 pages with its full sidebar, and 314 with the short one, where hemadoc held 366. It took 162 and 25 times as long. At 1,000 pages, with both on, hemadoc held the least: 74 MiB, next MkDocs Material with 86.
- **Size of the site, with every page in the sidebar.** hemadoc then wrote 126 MB at 1,000 pages, more than Hugo with Book (119 MB), mdBook (98 MB) and Docusaurus (71 MB), and 2.4 GB at 5,000, more than Hugo with Book (2.2 GB) and mdBook (494 MB). With its own sidebar it wrote the least: 48 MB, next Docusaurus with 62 and MkDocs Material with 63, both with the short sidebar. A site that also publishes [`content.json`](configuration.md#contentjson) is about twice as large: that file is 48 MB at 1,000 pages. hemadoc writes a Markdown copy of every page beside the HTML.
- **A small first page.** On the 10 page site, Hugo's page was lighter by 1 kB, without what it then fetched in the background.

## Read the numbers with this

- **The sidebar explains part of the gap, not the order.** With every page listed, hemadoc takes 0.93 s where it took 0.54, writes 126 MB instead of 48 and needs the same memory; Zola with Goyo, the next fastest with search and colours, takes 2.0 s. At 5,000 pages it takes 13 s where it took 3.0 and writes 2.4 GB instead of 268 MB, and Zola with Goyo takes 21 s. With the section only, MkDocs Material goes from 28 s to 13 and VitePress from 66 s to 29, and hemadoc is still 24 times as fast as MkDocs Material. A full list is a choice of theme: you may want it.
- **Each tool does other work too.** hemadoc [links snippets to source](../README.md) and writes files for agents; these repositories hold no source, so linking cost next to nothing here. Others bundle JavaScript, render components, colour many more languages, and offer versions, translations and plugins that others wrote, which hemadoc does not have: it has [a few of its own](plugins.md) and takes yours from a folder.
- **The pages are generated.** Headings, lists, tables, links between pages, short code blocks that hold shell commands only, footnotes, comments and folds, in made-up words: [`scripts/bench-repos.mjs`](../scripts/bench-repos.mjs). No images, no front matter of your own, no components.
- **Little was set.** Each tool has the defaults of its own starter, apart from what the rule at the top and the last column below name. A tool that failed here may well build the site with more memory or other settings.

## How it was measured

| | |
|---|---|
| Build | The production build command, from the start of its process to its end, inside the container. Starting the container and installing the tool are left out. Each build starts in a new container, so with no cache of the tool. One build of 10 pages is run first and not counted, for every tool, so that no tool pays for the first read of its image from disk. |
| Second build | Once more in the same container, with the output removed, for the tools that keep a cache between builds. |
| Runs | Up to 1,000 pages: five below 12 seconds, three below two minutes, one above. At 5,000: three below three minutes, one above. The tables show the median. |
| Limits | 10 minutes, and 10 GB written. |
| Peak memory | The most memory that all processes of the build held at once: `anon` and `shmem` of the container's cgroup, read every 2 ms. The page cache is left out, because it would charge a build for the files it writes. Two other readings, the sum of resident memory over the processes and `ru_maxrss`, agree within 20% at 1,000 pages. Only for the smallest numbers do the programs themselves, mapped from disk, make a difference: 1 MiB for hemadoc on 10 pages is 6 MiB of resident memory. |
| Output | All files of the finished site. |
| One page | A page in the middle of the site in a headless Chromium, and everything it loads until it is quiet. |
| Search and colours | Checked in the same browser on the 10 page site: a code block shows more than one colour (except in mdBook, see [the tools](#the-tools)), and typing a word that only one page has brings up a link to that page. |

The raw results, with every run, are in [`wiki/data/compare.json`](../wiki/data/compare.json).

Not compared: how the pages look and read, how good search is, rebuild time while you edit, accessibility, and how much work it is to set a tool up or to change its look.

## The tools

| Tool | Version | Installed | Search | Coloured code | Changed for these pages |
|---|---|---|---|---|---|
| hemadoc | 0.11.0 | 3.8 MB | on by default | on by default | Nothing |
| [mdBook](https://rust-lang.github.io/mdBook/) | 0.5.4 | 13 MB | on by default | on by default; nothing to colour in these shell commands | A `SUMMARY.md` that lists every page; the README moved into `src/` |
| [Zola](https://www.getzola.org/) with [Goyo](https://github.com/hahwul/goyo) | 0.23.6, theme at `53b3218` | 96 MB | turned on by us | turned on by us | Titles in front matter; links in Zola's `@/` form; an index file per folder; search and code colours turned on. The theme loads a 1.1 MB font |
| [MkDocs Material](https://squidfunk.github.io/mkdocs-material/) | 1.6.1 and 9.8.3 | 137 MB | on by default | turned on by us | The README is `docs/index.md`; code colours turned on. A page loads the whole search index. Its build log says Material reaches end of life on May 5, 2027, and names Zensical as successor |
| [Hugo](https://gohugo.io/) with [Book](https://github.com/alex-shpak/hugo-book) | 0.173.1 and 0.16.0, its starter at `fe24b54` | 173 MB | on by default | on by default | Titles in front matter; an index file per folder; the content committed to git, which the starter reads; base URL `/`. The starter turns on a service worker that is meant to fetch the whole site in the background |
| [VitePress](https://vitepress.dev/) | 1.6.4 | 268 MB | turned on by us | on by default | A written sidebar, one closed group per folder, because VitePress makes none; the README is `index.md` |
| [Starlight](https://starlight.astro.build/) | 0.43.4, Astro 7.5.3 | 389 MB | on by default | on by default | Titles in front matter; links to `.md` files rewritten; the sample pages and their sidebar removed |
| [Docusaurus](https://docusaurus.io/) | 3.10.2 | 466 MB | none built in, its docs point to Algolia | turned on by us | Colours for shell code turned on; HTML comments written as MDX comments; the README is the starter's intro page; sample docs and blog removed |

"Installed" is what the tool adds to a plain Debian image, with its runtime (Node or Python). With [diagrams](plugins.md#diagrams) since 0.14.0 and the [MCP server](mcp.md) since 0.17.0, hemadoc is one file of 5.0 MB. Since 0.18.0 it draws footnotes, and every page of these repositories has some: builds take 4 to 9% longer than with 0.17.0, 0.51 s and not 0.46 for 1,000 pages when measured one after the other, the sites are 1 to 2% larger, and memory is 2 to 11 MiB higher. Node is 26.15.1. The versions of the tools are pinned, and the base images by digest. The packages that npm and pip bring with a tool are not.

## What each tool does

The feature rows of the [README's table](../README.md#next-to-the-others), read on 2026-12-26 in the source and the docs of the versions above. None of it was run for this. "–" means that nothing was found, built in or as a package, not that it can't be done; "partly" that it does a part, named below; "plugin" that a separate package does it, often one of several; "option" that it is built in and needs a setting.

- **Takes a repository as it is:** READMEs and `docs/` become a site with a sidebar, with no configuration, no front matter and no file moved. What each other tool needed is in [the tools](#the-tools).
- **Finds the source lines of a snippet, and links them:** from the text of the snippet alone, to a commit or tag. For Docusaurus, [docusaurus-theme-github-codeblock](https://github.com/christian-bromann/docusaurus-theme-github-codeblock) shows the lines of a GitHub address that you write, and can link to them. mdBook, MkDocs Material and VitePress can include lines of a file in a page, so the text can't go stale, and Zola, Hugo, Starlight and Docusaurus can with a little code of yours. None of these was found to link to the source.
- **Finds pages older than their code:** `mdbook test` compiles Rust samples, which is another way to notice.
- **`llms.txt` and Markdown for agents:** [mdbook-llms](https://github.com/ttdonovan/mdbook-llms), [mkdocs-llmstxt](https://github.com/pawamoy/mkdocs-llmstxt), [starlight-llms-txt](https://github.com/delucis/starlight-llms-txt), [vitepress-plugin-llms](https://github.com/okineadev/vitepress-plugin-llms), [docusaurus-plugin-llms](https://github.com/rachfop/docusaurus-plugin-llms). Hugo's Book theme can write each page as plain text.
- **Dead links inside the docs:** links to pages and to headings. hemadoc does not try web addresses; `zola check` does. [mdbook-linkcheck2](https://github.com/marxin/mdbook-linkcheck2), [starlight-links-validator](https://github.com/HiDeoo/starlight-links-validator). Zola checks its own `@/` links. MkDocs warns about headings only with `anchors: warn`. VitePress checks pages, not headings. Hugo checks `ref` links, and Markdown links with an option of the Book theme.
- **Search without a service:** Zola and VitePress have it behind a setting. Docusaurus supports Algolia, and community plugins search in the browser.
- **Memory, site size, page weight, installed size:** measured, from the tables above, each tool with its default sidebar. The speed chart takes the shortest sidebar each tool offers.
- **Site in several languages:** [mdbook-i18n-helpers](https://github.com/google/mdbook-i18n-helpers), [mkdocs-static-i18n](https://github.com/ultrabug/mkdocs-static-i18n).
- **Versioned docs:** [mike](https://github.com/jimporter/mike) for MkDocs, [starlight-versions](https://github.com/HiDeoo/starlight-versions), [vitepress-versioning-plugin](https://github.com/imb11/vitepress-versioning-plugin).
- **Plugins, or parts to reuse:** Zola and Hugo have no plugins, but shortcodes, which a page can call, and Hugo has modules. hemadoc has [four plugins built in](plugins.md), tabs, a bar chart, Mermaid diagrams and a search for long lists, a [playground](plugins.md#playground) that takes an engine of yours, and [your own from a folder](plugins.md#your-own-plugin). There are none by others to install, and a plugin of your own works in the page, not in the build, so it has "partly".

## Run it yourself

On Linux, with Docker, Bun 1.4 or newer, git and Chromium:

```sh
scripts/compare.mjs --results results.json      # everything: about two hours
scripts/compare.mjs --only hemadoc,mdbook --sizes pages-1000 --results results.json
scripts/compare.mjs --table --results results.json
```

Each built site is copied out to measure it, up to 8.3 GB, so set `TMPDIR` to a folder on a real disk with room for it.

It builds an image per tool, all with the label `hemadoc-compare`, and leaves them there. The build cache stays too: 0.75 GB for two tools in one trial. The set-up of each tool is in [`scripts/compare/`](../scripts/compare/tools.mjs).
