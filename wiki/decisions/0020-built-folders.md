---
kind: decision
description: How preview serves a folder that is already built, and what --run watches.
paths: [app/folder.blood, app/serve.blood, scripts/test-preview.mjs]
checked: 7dbd61e
---

# 20. A built folder is previewed from memory

**Context.** [Issue 118](https://github.com/rbobillot/hemadoc/issues/118): look at a site that any tool built, with the reload and the safety of the preview of a repository.

**Decision.** `hemadoc preview FOLDER` reads the folder into a table in memory and answers from the table, as GitHub Pages would. `serve` stays as a second name. `--run COMMAND` builds the folder first and after each change to a tracked file or to what `--watch` names, never to the folder.

| Chosen | Instead of | Why |
|---|---|---|
| Files in memory | Reading the disk for each request | A request can't reach the disk, whatever its path holds. The cost is memory, bounded by the limits |
| One listing every 500 ms, read after it stays the same once | A watch of the file system, or a read at each change | A build in progress is not shown, unless it pauses |
| A port for each folder, from its real path | Port 4000 for all | One origin for two sites lets an open page of one read the other |
| No script for a service worker | Clearing the browser's storage | A worker would outlive the preview and answer for the next one. Clearing would delete what the user's own site keeps |
| Finding `guide.html` and `404.html` | Exact paths only | Sites are written for hosts that do it |
| Building options are errors with a folder | Ignoring them | An ignored `--allow-scripts` or `--theme` would look as if it worked |

**Consequences.** A folder over the limits is refused, and there are no byte ranges. A change shows after about a second, later for a large folder, which is listed less often. With `--run` the folder is read when the command has ended; what the command left running can still write later. Without it, a build in progress is shown only when the files stop changing for a moment. What a site stores in the browser stays for a later site on the same port, and a shared worker of it can outlive its tabs there.

**Evidence.** `scripts/test-preview.mjs`. On 5,000 pages (51.3 MB) with a release build of this change on `7dbd61e`, 12 cores, Linux, warm cache, three runs: serving after 0.11 s, 57 MB of memory, 109 MB after a reload, about 3% of a core while nothing changes, and a change shown 0.93 to 0.94 s after it. With 99,900 small files, listing less often took the idle share from 30% to 7% of a core. A change was shown 1.5 to 3.9 s after it, and 3.1 to 4.5 s when another file was written every 1.5 to 4 s (two sets of runs, the second on a busier machine).
