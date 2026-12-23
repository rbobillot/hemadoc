# core

Pure functions, plus one service for reading files (`core/source.blood`).

- `article.blood` turns Markdown events into HTML. It keeps a stack of open elements, so unbalanced raw HTML cannot break out of the article.
- `raw_html.blood` is the allow-list. Add to it only with a hostile test.
- `links.blood` decides where every link goes. One function, `Links.resolve`, sees all of them.
- `snippets.blood` scans one file at a time, so memory follows the largest file, not the repository.
- `highlight.blood` uses `pkg/syntax` and a table for the languages it lacks. It must return the same text it was given, escaped.

Traps: maps with keys from the repository use `std.SecureMap`, so a hostile repository cannot force slow lookups. The key is a parameter, which keeps tests repeatable. Offsets are bytes: never cut text at one without checking the character boundary.
