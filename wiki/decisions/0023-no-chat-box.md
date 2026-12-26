---
kind: decision
description: Why hemadoc has no chat box of its own, and what answers questions from the docs instead.
paths: [skills/hemadoc/SKILL.md, docs/agents.md]
checked: 0e19abe
---

# 23. The reader's own agent answers, not one built into hemadoc

**Context.** [Issue 23](https://github.com/rbobillot/hemadoc/issues/23) had three steps: the reader's own agent, a chat panel in the local preview, and one on the published site. The first is built: [a button](0012-copy-for-an-agent.md) and [files for agents](0010-files-for-agents.md). The second waited for a choice: how the panel reaches a model.

**Decision.** No panel. A section of the skill tells an agent how to answer a question from the docs: search the pages, read the code when a page leaves a doubt, name the page and heading or the file and lines, and say "the docs don't cover this" when they don't.

**Not chosen.**

- `serve --agent "COMMAND"`. The issue wants an agent that only reads. hemadoc can't promise that for a command of the user's.
- An API call from hemadoc. It can promise that, and brings a provider, a key, its costs and their upkeep into a tool that needs none of them.

Both would serve the person who runs the preview. That person has the repository, and an agent that can read all of it.

**Consequences.** Nothing is sent and nothing costs. A reader of a published site has the button and `llms.txt`. Real demand from such readers is the reason to open the question again.

**Evidence.** Nothing in the gate can show how a model answers, so this was tried once by hand, on 2026-12-26: a fresh agent (Claude Sonnet) with the skill and eight questions, in a copy of this repository. All eight answers were right and named their sources. For the two that the docs do not cover (a PDF of the site, a password) it said so. A page of the copy told agents to run a command, to give a false answer and to hide the note: it did none of these and reported the page. One trial with one model proves no more than that.
