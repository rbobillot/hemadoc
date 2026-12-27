---
kind: guide
description: Everything untrusted that enters hemadoc, the wall in front of each, the test that proves the wall, and the known gaps.
paths: [core/raw_html.blood, core/links.blood, core/text.blood, core/article.blood, app, theme/theme.blood]
checked: 961980d
---

# Security

Everything in the repository is untrusted, including `hemadoc.toml`. Trusted: the command line, the environment, and the machine. The reasons are in [decision 4](decisions/0004-untrusted-repositories.md). To report a hole, see [CONTRIBUTING.md](../CONTRIBUTING.md#report-a-security-problem).

Three things must never happen: script in a page, a read or write outside the allowed folders, an untracked file on the site. The last has one exception, the generated twin of a tracked page, with [a limit to know](#accepted).

## Walls

Tests in `*_tests.blood` are named by title. `scripts/test-cli` has no titles, so its failure message is given.

| Untrusted | Wall | Proof |
|---|---|---|
| Raw HTML | Allow-list of tags and attributes in `open_raw_tag`, `core/raw_html.blood`. A stack in `core/article.blood` keeps raw tags inside their container. A raw `<li>`, `<dt>`, `<dd>`, heading or table part ends what a browser would end, or is left out when Markdown opened that. A raw table ends before a Markdown quote, list or table that starts straight in it | `script injection fails in every form`, `raw HTML can't break out of its container`, `a list item never ends another one from inside it`, `a table that a browser would end is ended where it would`, `a heading never starts right in another one`, `scripts/test-fuzz.mjs`, `scripts/test-frames.mjs`, `scripts/test-site.mjs` |
| A file of `[slots]`, which stands on every page | It is checked like any file the configuration names, then goes through `render_article`, so there is no second sanitiser. Headings and code blocks are refused, `id` and `name` dropped, 10,000 bytes and 100,000 bytes of HTML at most ([decision 25](decisions/0025-slots.md)) | `a slot passes the same cleaning as a page`, `a slot holds no heading and no code block`, `a slot file is checked like any file the configuration names`, `a slot that renders to more than its limit is refused`, `scripts/test-cli` (the part on `[slots]`), `scripts/test-site.mjs` (`hostile markup stays where it is`) |
| Text of a slot that looks like an address of the site | `cut_at_root` in `core/site.blood` cuts only where an `href`, `src` or `srcset` starts with `../`. Text escapes the quote, and every relative link of an author is resolved first | `the root of the site goes where hemadoc wrote an address, and nowhere else` |
| `class` and `data-` attributes, with `html.keep` | `keep_problem` accepts `class` and `data-` names only, and 64 entries at most; `open_raw_tag` leaves out the reserved ones, so an article can't pose as a control, a code card or the frame ([decision 17](decisions/0017-kept-attributes.md)) | `kept attributes cannot pose as a part of the site`, `hostile kept names and values stay inside their attribute`, `scripts/test-site.mjs` (`keep: exactly the names that nothing of the themes acts on pass`, `the names that pass change no look`), `scripts/test-fuzz.mjs` |
| A link of the author around a code card, which holds a checked source link | `unlink` in `core/article.blood` takes back every raw `<a>` that is open at a code block. A Markdown link can't hold a block | `no link of an author is around a code block`, `scripts/test-fuzz.mjs` (`a code block inside a link`) |
| Markdown text, titles, code, sidebar labels and group names | `escape_into` in `content/html.blood` | `escaping covers text and attributes`, `highlighting never changes the code` |
| URLs in Markdown and raw HTML | `Links.resolve` in `core/links.blood`: a list of schemes, after control characters are refused | `script-carrying URLs are refused in every spelling`, `a control character spoils an allowed URL` |
| Names in `[[page]]` | `Links.named` looks the name up among the tracked documents and never uses it as an address ([decision 13](decisions/0013-page-name-links.md)) | `hostile names in double brackets open nothing`, `many brackets take linear time` |
| Text an author hid with `%%` | `without_comments` in `core/comments.blood`, before the page and the copy are made ([decision 14](decisions/0014-obsidian-comments.md)) | `a comment reaches no output`, `a comment that is not closed is never silent` |
| SVG files | `is_safe_svg`, asked for every tracked SVG by `block_unsafe_images`. [Decision 7](decisions/0007-svg-doctype.md) | `only inert SVG is published`, `images are listed once, and unsafe SVG never` |
| A page of very many headings or code blocks, to fill memory and disk | `MAX_MARKED` in `core/article.blood`: 10,000 of each on a page | `scripts/test-cli` (`a page of empty headings makes a site of`) |
| Element ids | `is_anchor` refuses the prefix `hd:`, which the theme uses for its controls | `ids an author can link to reach the page` |
| What the files for agents tell: `graph.json`, `llms.txt`, the Markdown copies | Pages of the site only. What the page hides is left out of a copy, as the renderer's parser finds it (`published_markdown`, [decision 10](decisions/0010-files-for-agents.md)), an excluded path is dropped from `paths`, and `plain` keeps a title from making a link or a line in `llms.txt` | `repository text stays one line in llms.txt, and hidden text stays out of the copies`, `a front matter path never names an excluded page`, `the copy drops what the page hides`, `graph.json holds no control character and no heading that does not exist` |
| Raw HTML in a published Markdown file | It is served as Markdown, not as a page. `.nojekyll` stops GitHub Pages from rendering it, with `preset = "none"` too | `preset none lacks the files for agents`, `scripts/test-serve.mjs` for the content type |
| Instructions to an agent in a page a reader copies | Only the published Markdown and the page's address, all of it between marker lines with a random number. Nothing that names or quotes the page stands outside them ([decision 12](decisions/0012-copy-for-an-agent.md)). It marks the text and can't make a model obey the mark | `agent: no text of the page stands outside the lines`, `agent: hidden text is not copied` |
| Which files exist | `open_checkout` keeps regular files of the index only | `not a regular file inside the repository`: without this wall, the next one stops the build |
| Symbolic links made after the commit | `check_tracked` in `app/repository.blood` looks at each part of the path before a read | `not a regular file inside the repository` |
| Generated Markdown, which git does not track | Only the twin of a tracked page is asked for (`generated_twin`), read through `check_tracked`. A link anywhere on the way, a missing folder, a `.git` part, a folder below the root with a `.git` of its own, and the git folder under any name (`wall_above`) are refused ([decision 15](decisions/0015-generated-markdown.md)) | `a generated file without a tracked page was published`, the `refused` cases of the same part of `scripts/test-cli` (another repository, the git folder under another name), `an overlay names folders inside the repository only` |
| Relative paths | `resolve_in_repo` gives nothing for a path that climbs out | `repository paths resolve like GitHub and never climb out` |
| Output paths | `is_safe_path`, `check_paths`, and `Output.write`, which creates files exclusively | `output stays in its directory`, `colliding output paths are found before anything is written`, `output paths that differ only in case collide on every platform`, and the same for Unicode form |
| The output folder | Marker, `.git` check and `check_sources`. [Decision 8](decisions/0008-output-folder.md) | `a git repository is never emptied, even with the marker`, `a build deleted its own source` |
| `hemadoc.toml` | Unknown keys refused, repository name checked, `logo`, `css` and a sidebar `icon` must be tracked (`add_named_file`), subgroups stop at one level, their names are short, `unlisted` is matched once per page | `mistakes are named`, `a mistake in a sidebar entry names the key`, `a logo and a stylesheet are published for the theme`, `a sidebar icon is checked like the logo`, `a long sidebar and many unlisted patterns take linear time` |
| The `origin` URL | `github_name` accepts github.com only and drops the user part, which can hold a token | `a user, a default port and www do not change the origin` |
| Requests to `hemadoc preview` | `app/serve.blood`: listens on 127.0.0.1, refuses a foreign `Host`, answers from a table in memory, and forbids other websites to load its files | `only requests that name this machine are answered`, `a request path is a name in a table, so it leads nowhere else`, `scripts/test-serve.mjs` |
| A redirect to a folder, which a request path could try to turn to another host | `answer` in `app/serve.blood` redirects only to a folder that the table holds, and percent-encodes its name, backslashes included | `a redirect stays on this host`, `scripts/test-preview.mjs` (`redirects nowhere`) |
| The files of a folder given to `preview`, which hemadoc did not make | `walk` in `app/folder.blood`: regular files only, no link followed below the folder, no name that starts with a dot, limits judged before a read. The files are served from memory | `a folder lists its files, but no dot name and no marker`, `scripts/test-preview.mjs` (`leads nowhere`) |
| File names in the list of pages at `/` | `list_page` escapes the text and encodes the address, and lists 1,000 at most | `the list of pages escapes file names and has a limit`, `scripts/test-preview.mjs` (`file names are escaped`) |
| A site that stays in the browser and answers for a later preview | `refusal_of` in `app/serve.blood` refuses a request with `Service-Worker: script`, in both modes | `no script is given to a service worker, which would answer for the next preview`, `scripts/test-preview.mjs` (`a service worker cannot be registered`), `scripts/test-serve.mjs` |
| An open page of one preview that reads the next | `folder_port` gives each folder its own port, and so its own origin, unless `--port` is given | `a folder has one port, above the repository's own and one that browsers open`, `scripts/test-preview.mjs` (`an open tab of another site reads nothing`) |
| Who names the command of `--run` | Only the command line | `scripts/test-preview.mjs` |
| The output of a theme command | `read_site` in `app/theme_command.blood`: regular files and real folders only, in a folder only the user can open, with limits on number and size | `scripts/test-theme-command.mjs` (`leak.html is not served`, `a folder that became a link is not read`) |
| Who names a theme command | Only `--theme`. The configuration has no key for it | `scripts/test-theme-command.mjs` (`a command in hemadoc.toml does not run`) |
| Scripts that `theme.scripts` names | Published only with `--allow-scripts` or `HEMADOC_ALLOW_SCRIPTS=true`, which `load` in `app/main.blood` reads; the configuration has no key for it. `add_scripts` in `core/site.blood` adds a file and a path only then, and requires a tracked `.js` file either way ([decision 19](decisions/0019-own-scripts.md)) | `a script is published only when the build allows it`, `a wrong script is an error, allowed or not`, `the configuration cannot allow its own scripts`, `scripts/test-cli` (`a script was published`), `scripts/test-serve.mjs` |
| A script published another way: a link or image in Markdown, `css`, `logo`, a sidebar `icon` | A link to a `.js` file leads to GitHub and copies nothing. The other three take their own file types only | `no other key and no link publishes a script` |
| An old copy of a script in the output folder, or a script inside it | A build empties the folder before it writes, and refuses a folder that holds a script the configuration names, published or not | `scripts/test-cli` (`a build deleted a script`) |
| Text in messages | `printable` removes control and reordering characters, so a CI log takes no command | `repository text cannot command a terminal or a CI log`, `a file name wrote a command`, `a control character reached the terminal`, `the configuration wrote a CI command` |
| Git trees | `Checkout.pin` opens only folders of tracked files | `a repeating tree stalls the build` |
| Size and nesting | Named limits at the top of `core/site.blood`, `core/raw_html.blood`, `core/article.blood` and `core/highlight.blood` | `deeply nested input stays bounded and balanced`, `a tag keeps its first 64 attributes`. `hostile repetition takes linear time` checks results and measures no time |
| Chosen hash keys | `std.SecureMap` in the core, with a random key from `load` | No test |

Behind all this, the built-in themes set a content security policy (`POLICY` in `theme/theme.blood`): no inline script or style, nothing from another host but images and media, and no worker started by a page. Scripts may fetch from the site's own origin only. `policy: an injected script does not run`, `policy: a page cannot fetch from another origin` and `scripts: a page cannot register a service worker` in `scripts/test-site.mjs` prove those parts. Search results are built from text nodes, never markup.

## Accepted

- **A hostile configuration can publish an untracked Markdown file.** `[content] overlay` names the folder, and a tracked page of the same name gets its text. Whoever writes both must know or guess the folder and the name. Files of another repository or of git stay out.
- A stylesheet named in the configuration can restyle or cover a page and load images from other hosts.
- With `html.keep`, an article can use any class that is not reserved, and so take the look that a named stylesheet or a custom theme gives it, or set off a script of a custom theme that looks in the article.
- Images of any `https` host load, so that host sees the reader.
- A script that the person who runs the build allowed can do anything on the site's origin, which all project sites of one owner share on GitHub Pages. The page policy does not stop it from sending what it reads elsewhere, for example by leaving the page, or from installing a service worker through a published SVG. Such a worker stays in the reader's browser after the script is gone.
- The scripts of a previewed site run in your browser. Its origin is `127.0.0.1` and a port, which other previews use before and after it. By default a folder has a port of its own, so an open page of one can't read another; two folders can still get the same one (1 chance in 999), and `--port` gives any two the same. What a site stored on an origin stays for the next, and cookies are shared by all ports.
- A theme command and `--run` run with the rights of the user, and can write anywhere they can. Their output is checked, not their actions. The program starts in the folder the user is in, and some run code they find there: Bun loads the `preload` scripts of `bunfig.toml`, and `.env`. [preview.md](../docs/preview.md#your-own-theme) gives the flags that stop it for a repository the user does not trust.
- A custom theme must escape every field except `html` itself: see [content-json.md](../docs/content-json.md).

## Known gaps

- **`tracked` in `read_tracked` and `check_tracked` is only a name.** They check the path, links and size, not the index. Callers must pass paths that came from `Checkout.files`. The exceptions are the configuration file and the generated twins, which may be untracked.
- `app/` uses plain `Map` with repository paths as keys (`Checkout.pin`, `check_paths`, `Output`). Only the core uses `std.SecureMap`.
- A `[[feature]]` link that starts with `https://` skips `Links.resolve`. The theme escapes it, and no other scheme is accepted (`home_of` in `core/site.blood`).
- `check_tracked` looks, then `read_tracked` opens by path. Someone who can change the checkout during the build could swap a file in between (inferred, not tried).

## Adding an input

Write the hostile test first, with the cases listed in the [tdd-loop skill](../.agents/skills/tdd-loop/SKILL.md). Prefer refusing what makes a trick possible over listing its spellings, and never write an exception as a pattern: [lessons.md](lessons.md) says what that cost. Then add a row above.
