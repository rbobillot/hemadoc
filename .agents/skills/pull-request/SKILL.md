---
name: pull-request
description: Use when opening a pull request or changing its description. Holds the order of the text, and how to make its pictures, diagrams and charts.
---

# Pull request

A reader who knows nothing of the work understands the change in half a minute. Write in this order:

1. **Problem.** What someone could not do, or what went wrong. One to three sentences.
2. **Solution.** What they get now. A short example when users type something new.
3. **Visuals.** See the table.
4. `<details>`: how it was checked, what was not checked, long output, choices for a reviewer. Leave a blank line after `</summary>`, or GitHub shows the Markdown as text.

What a reader must act on is never folded: a breaking change, a question, a risk. `Closes #N` comes last.

| The change | Show |
|---|---|
| Alters how a page looks | A picture before and one after, side by side in a table, of the same page at the same size |
| Alters what happens on a click, a key or a save | An animation of a few seconds |
| Decides, loops or refuses | A Mermaid `flowchart TD`, as a tree with the question in each node |
| Is a sequence of steps | A Mermaid `flowchart LR` |
| Alters speed, size or a count | A Mermaid `xychart-beta`: `bar` to compare cases, `line` for growth |
| None of these | Nothing. A picture that says no more than the text is noise |

## Pictures

1. Build the same small repository twice, with `origin/main` and with the change. For an older version, use its image: `ghcr.io/rbobillot/hemadoc:0.6.0`.
2. Write a steps file (its form is at the top of `scripts/capture.mjs`) and run it on both sites:

   ```sh
   scripts/capture.mjs menu.mjs site-before menu-before.png
   scripts/capture.mjs menu.mjs site-after menu-after.png
   scripts/capture.mjs search.mjs site-after search.gif
   ```

3. **Look at each file.** It becomes public and stays public: only made-up or public content, no private name, path or address.
4. Open the pull request, then store the files under its number and paste the Markdown that comes out:

   ```sh
   scripts/pr-media 123 menu-before.png menu-after.png
   ```

   They go to the branch `pr-media`, never to the branch of the change.

Write a real description between the brackets of each picture.

In a table with two columns, GitHub shrinks a picture to about 400 pixels. Cut it to what changed: `crop` in the steps file.

## Charts

- Only numbers that were measured, with the machine and the command in the `<details>`.
- `xychart-beta` has no legend and draws two `bar` series over each other. Give the larger one first, and name both in the sentence above.
- Two numbers are a sentence, not a chart.

## Before you ask for a review

The README, the docs and their numbers, pictures and diagrams say what the change does now: go through [what follows what](../../../wiki/changes.md#keep-the-readme-and-the-docs-current).

Open the pull request in a browser: GitHub shows a broken diagram as an error, and only there.
