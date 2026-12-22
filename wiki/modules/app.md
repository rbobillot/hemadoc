# app

Owns every side effect. `scripts/test-cli` tests it with real repositories.

- `repository.blood` reads git without running `git`. It opens the index, objects and packs through `pkg/git`.
- `output.blood` is the only code that writes or deletes.
- `main.blood` picks the repository name (`--repository`, configuration, `GITHUB_REPOSITORY`, `origin`) and the revision (`--revision`, the tag being built, the current commit).

Traps: a shallow clone is enough. A damaged git object fails the build. It does not drop a link in silence.
