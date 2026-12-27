---
kind: record
description: Problems in Blood that cost time here, with how to reproduce and work around them.
paths: [workspace.blood, scripts/gate, scripts/embed.mjs]
checked: 1c5ccdf
---

# Blood issues

Reproduced with Blood 0.0.25.

| Problem | Reproduce | Workaround |
|---|---|---|
| A dependency's FFI grants do not follow it: using `git` also needs grants for its own dependencies `diff` and `walk` | Depend on `git` only, `blood check` | Repeat them in `workspace.blood` |
| Commands started together on a cold store fail with `source was superseded by a newer owner` | With `BLOOD_CACHE_DIR` on an empty folder, `blood pkg fetch`, then start `blood check` and `blood test` at once | Run `blood check` alone first |
| An import that `deps` does not declare is accepted between members of a workspace, by `check`, `lint`, `test` and `build` | Two members, no `deps`; call a `pub fn` of one from the other | The gate looks: [package boundaries](gate.md#package-boundaries) |
| `caps: []` does not stop a library function from asking for `std.sys.Fs`. Only the package that provides the service is checked | A member with `caps: []` and a function that `needs { std.sys.Fs }`, called from a `main` without `caps` | The same check |
| A copy of a text takes a power of two of memory, or twice that: `clone` and `std.text.from_utf8_lossy` of 9,000 bytes allocate 16,392, `text[a..b].clone()` 32,784 | Print what each allocates in a small program | `into_text` and `fitted` in `core/text.blood`: `Bytes.with_capacity` is exact and `Bytes.into_str_lossy` does not copy |
| The `http` reactor drops a request that has arrived when its thread comes back late: `ready_before` compares `idle_ms` with the clock before it reads | Block the thread that dispatches for longer than `idle_ms`, and send a request on a connection that was accepted before | `listen_and_serve` in `app/serve.blood` leaves the blocked time out of the clock it passes |
| `pkg/syntax` takes a `#` inside a YAML word for a comment | Lex `- uses: a#b # note` as `yaml`: the comment starts at `#b` | `highlight` in `core/highlight.blood` lets its own table win over `pkg/syntax` |
| No way to embed a file in a binary | Look for one in `blood guide language` | Generated `.blood` file, checked for drift |
| `pkg/mermaid` sizes a box by an estimate that is too narrow for Chinese, Japanese and wide letters, and the text spills out | Draw `flowchart LR` with `A[日本語のドキュメントを読む]` and `B[WWWWWWWWWWWWWWWWWWWW]`: in Chromium the texts are 156 and 226 px wide, the boxes 126 and 176 | None here. The [docs](../docs/plugins.md#diagrams) say to break such a label |
