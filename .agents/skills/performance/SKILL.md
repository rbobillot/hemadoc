---
name: performance
description: Use when a change touches code that runs for each page, file or snippet, when a build is slow or heavy, or before you write a number about speed or memory.
---

# Performance

Speed and low memory are key features. Measure, change one thing, measure again.

## When

- The change runs for each page, file or snippet, or reads git objects: compare before and after.
- CI says it is slower: the `speed` job compares the base of a pull request with the change.
- You write a number in a pull request, the wiki or the docs.

## Measure

Build both commits in release, on the same machine, with nothing else of yours running. Where several worktrees share a machine, take the gate's lock.

```sh
blood build hemadoc.app.main -o dist/hemadoc           # the change; keep a copy of the base binary
scripts/bench.mjs BASE dist/hemadoc                    # they take turns
scripts/bench.mjs BASE dist/hemadoc --only code-1000 --runs 9   # one repository, more runs
flock LOCK scripts/bench.mjs BASE dist/hemadoc         # with the gate's lock
```

`scripts/bench-repos.mjs DIR` writes the same repositories for a run by hand. They take under 1 GB under `TMPDIR`: not on a RAM disk that is small.

Beside other documentation tools: `scripts/compare.mjs`, which needs Docker and takes more than an hour. Its results are in [docs/performance.md](../../../docs/performance.md).

## Find the cause

```sh
blood profile hemadoc.app.main --release -- build --root REPO --repository o/r --out OUT            # time
blood profile hemadoc.app.main --release --lines -- ...                                            # by line; needs `perf`
blood profile hemadoc.app.main --release --alloc -- ...                                            # allocations
blood profile hemadoc.app.main --release --heap-live -- ...                                        # what is still live at exit
```

For one function, write a `pub fn bench_*` and run `blood bench -k NAME`. The rest: `blood guide perf`.

## Write it down

Better numbers are news too: a change that makes hemadoc faster or lighter also updates what the README and the docs say, before the next release.

In [wiki/performance.md](../../../wiki/performance.md) or the pull request: the machine, the commit, the command, the number of runs and the best and worst. Never a number that was not measured, and never one from another machine as if it were comparable.

A cost that is meant goes through CI with a commit line `Performance-cost: REASON`.
