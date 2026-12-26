---
kind: module
description: The content.json contract as code, with what a change to it requires and what checks it.
paths: [content, docs/content-json.md, examples/js-theme]
checked: 7bd4d5f
---

# content

`content/content.blood` is the contract between the core and every theme, and `content/html.blood` holds the escaping and relative links that any theme needs. It imports nothing. The fields are documented for theme authors in [docs/content-json.md](../../docs/content-json.md). The reasons are in [decision 2](../decisions/0002-content-contract.md).

## Add a field

1. Add it in `content/content.blood`. Themes ignore fields they do not know, so `SCHEMA` stays.
2. Give it a default. Without one, `decode` refuses every document written before (`a missing field is reported by name`).
3. Fill it in `build_site`, `core/site.blood`. The sample in `content/content_tests.blood` needs it too if it has no default.
4. Name it in backticks in `docs/content-json.md`. `scripts/test-themes.mjs` fails when a field is missing there.

That check reads the source with a pattern: fields must be written `pub name:` with four spaces, above `pub enum DecodeError`.

## Rename, remove or change the meaning of a field

This breaks themes. Raise `SCHEMA`, write a [decision](../../.agents/skills/wiki-maintain/SKILL.md#supersede-a-decision), and update `examples/js-theme/build.mjs`, which refuses any schema but the one it knows.

## Invariants

- `encode_each` gives the text of `encode` in pieces, one page at a time. It encodes the site without its pages and cuts at `"pages":[]`, so `pages` must stay a list with that name (`the pieces of a document are the document, one page at a time`).
- `html` fields are safe as they are. Every other text is plain and a theme must escape it.
- A snippet has a `source` or a `reason`, never both and never neither.
- The `html` of `Page.parts` joined is `Page.html` ([decision 18](../decisions/0018-page-parts.md)). Each `fold` part has one `fold-end`, properly nested. `Part.kind` is text, so that a later kind still decodes.
- `Page.path` is part of the contract: links inside `html` are relative to it.
- `Group.items` stays one flat list, and a subgroup is a run of items with the same `group`. A tree would have changed `items` and so `SCHEMA`; this way a theme that does not know the field still draws every page.
- `escape_into` is right for text and for double-quoted attributes only. It leaves `'` alone.
- `relative_url` returns a percent-encoded URL. Do not encode it again; do escape it.
