---
kind: decision
description: How a project can require a source for its snippets, why that is a warning, and what is not counted.
paths: [core/config.blood, core/site.blood, docs/configuration.md, docs/check.md]
checked: bb3b075
---

# 24. Required sources are warnings, with named exceptions

**Context.** [Issue 90](https://github.com/rbobillot/hemadoc/issues/90). A project that wants every example backed by code had only infos, `snippet-unlinked`, among them many that ask for nothing.

**Decision.** `[snippets] require_source = true` makes a snippet that no tracked file holds, or that several places hold, the warning `snippet-unsourced`. `ignore_languages` leaves out languages, and `[[unsourced]]` one snippet, with a reason that the report repeats.

- A warning, not an error as the issue proposed. An edit to the code would stop the preview until the page follows. `--strict` makes it fail where it should, in CI.
- Not counted: a snippet under three lines, because it is never looked for, and one whose code is found but not committed yet. Neither says that the page is wrong. Code written as HTML, in `<pre>`, is no snippet for hemadoc and is not seen.
- Markdown files, images, files over 1 MB and files that are not UTF-8 text are not searched, as for links ([decision 3](0003-source-links.md)). A snippet that only such a file holds is reported.
- The lines are looked for without a GitHub repository too. Whether code backs a snippet does not depend on where a link would lead.
- An exception must name one snippet, or copies of one, or the build stops. A mapping still takes exactly one. The report repeats the reason for each copy, so its length is limited. One that is no longer needed is a warning, so the list does not outlive its reasons.
- Blocks past the limit of a page are not looked for, and a warning says so.

**Not chosen.** Excerpts, the other part of the issue: lines of a source file named in the configuration, for a theme to show. A theme gets the same from a snippet that quotes them, and an excerpt would publish code that no page shows. A theme that needs one is the reason to open this again.

**Evidence.** The tests from `a snippet without a source is a warning where sources are required` to `blocks past the limit of a page are not taken for sourced` in `core/site_tests.blood`, and `scripts/test-cli` (the part on required sources).
