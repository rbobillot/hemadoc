# 3. A source link needs proof

**Decision.** A snippet gets a link in two cases:

- **Exact.** Three or more non-blank lines that appear, whole lines and in order, at exactly one place in one tracked file.
- **Example.** A reviewed `[[example]]` mapping in `hemadoc.toml`, for a snippet shortened on purpose. A text both sides must hold ties them together. When it no longer does, the build fails.

Otherwise there is no link, and the report says why. Links are pinned to a full commit or a tag. `--revision` refuses a branch. The file on disk must be identical to the one at that commit, or the lines could differ.

Markdown files are never a source, because documents quote each other. A file over 1 MB or in another encoding than UTF-8 is not searched, and the report says so: a second copy could be in it.

**Consequences.** Short snippets stay unlinked. A build from a dirty checkout loses the links into edited files only.
