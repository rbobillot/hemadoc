# Blood issues

Seen with Blood 0.0.19.

| Problem | Reproduce | Workaround |
|---|---|---|
| `blood pkg lock` and `add` drop the credentials of an `HTTPS_PROXY` with a user and password | Set such a proxy, then `blood pkg lock` | Fetch packages without that proxy |
| A dependency's FFI grants do not follow it: using `git` also needs grants for its own dependencies `diff` and `walk` | Depend on `git` only, `blood check` | Repeat them in `workspace.blood` |
| Commands started together on a cold store fail with `source was superseded by a newer owner` | Remove `.blood/store-main`, start `blood check` and `blood test` at once | Run `blood check` alone first |
| No way to embed a file in a binary | Look for one in `blood guide language` | Generated `.blood` file, checked for drift |
