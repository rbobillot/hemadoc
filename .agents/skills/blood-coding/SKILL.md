---
name: blood-coding
description: Read before writing, editing or reviewing any `.blood` file or `package.blood` in this repository.
---

# Writing Blood here

Blood is pre-alpha and is not Rust. Do not guess syntax or `std` names: run `blood guide TOPIC` (`language`, `std`, `ownership`, `effects`, `testing`, `traps`, `perf`, `style`, `naming`, `packages`) or `blood map --sig 'std.text.*'`, and see the Blood repository's `skills/blood/`.

[examples.blood](examples.blood) holds the patterns below with their tests. Re-run it in a scratch package when the toolchain changes, and name the version in its `Last run with` line.

## Loop

1. Inner loop: edit, `blood test` (or `-k NAME`). It checks only what the selected tests reach, so a broken `main` can pass. No matching test exits 2.
2. Finish gate: `blood check` **and** `blood lint`, both clean; `blood build ENTRY` for a binary.

## Design

- Write the simplest code that works. Add a pattern (trait, service, generic) only when two real cases need it; a service also counts when a test must replace real I/O.
- Look for a `std` function or a first-party package (`md`, `syntax`, `toml`, `yaml`, `walk`, ...) first: `blood guide packages`.
- No imports: use full paths or `@prelude` names. Mark exports `pub` and local helpers `priv`.

## Services: keep I/O replaceable

`fn f(x: T) -> U needs { S } fails { E }`, in that order. Roots (`main`, tests) `provide` layers.

```blood
pub service Report default Report.Stderr {
    fn warn(msg: str)
}
pub layer Report.Stderr: Report needs { std.sys.Stdio } {
    fn warn(msg: str) { std.sys.Stdio.eprintln(msg) }
}

test "bounded load and env default, all in memory" {
    provide { std.sys.MemFs, std.sys.Env.Test } {
        std.sys.Fs.write("/a.md", b"# A\ntext")?
        assert load_page("/a.md")?.body == "# A\ntext"
        std.sys.Env.Test.set("OUT_DIR", "public")
        assert output_dir() == "public"
    }
}
```

- Declare the narrowest `std.sys.*` service, not `Host`.
- Give your own services a test layer (`Report.Stdout` in the examples), so a test can observe them.
- Test with `std.sys.MemFs`, `std.sys.Env.Test`, `std.sys.Stdio.Capture` (read `std.sys.Stdio.Capture.stdout_text()?`), `std.sys.Random.Fixed`.
- Real disk only when needed: `std.r#test.TempDir.with_prefix("x")?` plus `defer std.r#test.TempDir.close_quiet(move tmp)`. Never hard-code `/tmp`.

## Failures

- Name every error in `fails`. `?` propagates; `??` supplies a default for a failure or `.None`.
- Use `??` only when the reason does not matter. No silent catch-alls: handle named errors, end with `_ => ?`, and report what you swallow.

```blood
try { load_page(path)?.body.trim() } catch {
    std.sys.IoError { .. } => {
        Report.warn("no title file at $path")
        "Docs"
    }
    std.Malformed { .. } => {
        Report.warn("title file is not UTF-8: $path")
        "Docs"
    }
}
```

## Ownership

| Parameter | Meaning | Call |
|---|---|---|
| `x: T` | read borrow (default) | `f(x)` |
| `mut x: T` | exclusive, may write | `f(mut x)` |
| `move x: T` | takes ownership | `f(move x)` |

- Return `-> view str` / `-> view T` to lend part of an input; the caller keeps the lender alive.
- To keep a borrowed value: `.clone()` an owner, `.to_owned()` a `view`, or take it by `move`. A visible clone is fine; a pointless one is not.
- These clone silently: `Vec.get`, `Vec.slice`, `Vec.filter`, `Vec.find`, `Map.get`, `Map.keys/values`. Prefer `v[i]`, `get_view`, `view_of()[a..b]`, `for x in`, `keys_view()`.
- Drain owned items with `for x in move xs`.

## Resources

- `linear struct` values must be consumed exactly once (`linear_not_consumed`); `std.os.Fd` is one.
- Register `defer` right after acquiring (LIFO); `errdefer` runs only on failure. Traps skip both.
- For one whole buffer, prefer `std.sys.Fs.write_atomic`.

```blood
let fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
defer std.sys.Fs.close_quiet(move fd)
errdefer discard_partial(path)
for part in parts { std.sys.Fs.write_all(fd, part)? }
```

## Untrusted input

Repository contents are untrusted.

- Bound every read: `std.sys.Fs.read_regular_bounded(path, MAX)?` (returns `Bytes`; `.to_str()?` validates UTF-8). Also bound file counts, nesting depth and output size, with named constants.
- `Map` and `Set` hash without a seed. Key attacker-chosen strings with `std.SecureMap.new<str, V>()?` (`needs { std.sys.Random } fails { std.sys.IoError }`).
- Escape every string put into HTML (see `push_escaped`), building in one `std.bytes.Bytes`.
- Do not recurse without a depth limit: there is no tail-call guarantee.

## Traps

1. `"$name"` and `"${expr}"` interpolate. `"$s.len()"` is `s` then the text `.len()`. A literal dollar is `$$` (`"cost $USD"` is refused). No `+` on `str`. Raw `r"..."` never interpolates.
2. Closures are second-class: pass the literal at the call, never store it in a `let` or field.
3. In `if`/`while`/`match`/`for` headers, parenthesize: `if xs.any({ x => x > 2 }) { ... }`.
4. `s[a..b]` traps `utf8_boundary` mid-character. Cut at `find` results or `s.floor_char_boundary(n)`; `.len()` counts bytes, `.chars()` yields code points.
5. Keep the annotation `let head: view str = s[..n]`; without it the slice may copy.
6. `v[i]` traps out of range; `v.get_view(i)` gives `Option`. `find` fails `NotFound` rather than returning `Option`.
7. A live view blocks writes: `let x = v[0]` then `v.push(..)` while `x` is used is `live_view`.
8. A literal needs a type from context: `let n: u64 = 0` (`untyped_literal`).
9. Arithmetic is checked: `s.len() - 1` on `""` traps `integer_overflow`. Guard first.
10. `for x in xs` borrows: `out.push(x)` needs `x.clone()` or `for x in move xs`. Returning a read parameter is `moved_read_param`.
11. `std.text.split`/`lines` allocate every piece; use `split_views`/`lines_views` to scan.
12. Only `//` and `///` comments. Write `.Some(x)`/`.None`, `x.to_u64()` (no `as`), `continue(i + 1)` in stateful `loop`s.

## Speed

- Measure before and after on the same machine: `blood bench [-k NAME]` (`pub fn bench_x(mut b: std.perf.Bencher) -> u64`), `blood profile ENTRY --alloc`, `--lines`.
- Record budgets and measurements in `wiki/` with the command, machine and commit. Never write a number you did not measure.
- Enforce "no allocation" on a private wrapper with `@budget(max_heap_allocs: 0)`.

## When Blood misbehaves

Reduce it to a minimal package and record it in `wiki/blood-issues.md` with the workaround. A diagnostic naming `callee_facts` is a cascade: fix the first error.
