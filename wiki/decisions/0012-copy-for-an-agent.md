---
kind: decision
description: What the button for an agent copies, and why the page policy lets a script fetch from its own site.
paths: [theme/theme.blood, theme/assets/site.js, scripts/test-site.mjs]
checked: bf39219
---

# 12. A reader copies a page for their own agent

**Context.** [Issue 23](https://github.com/rbobillot/hemadoc/issues/23) starts with "bring your own agent": no model, key or server.

**Decision.**

- A button copies the published Markdown of the page ([decision 10](0010-files-for-agents.md)), so it can hold nothing the site does not already publish. Addresses alone would be of no use to an agent that can't fetch, or to a site on one machine.
- `site.js` fetches that file, so the policy has `connect-src 'self'`. Other origins stay blocked. A second copy of the Markdown inside each page would have needed no fetch, and doubled the pages and changed `content.json`.
- Nothing of the page stands outside the two marker lines, not even its title. The markers hold 96 random bits from the reader's browser, so repository text can't close its own block.
- A page opened from the disk can't fetch, and says so with a link. It does not copy the text of the HTML in its place, which would be a second, poorer format.

**Consequences.** A marker does not make a model obey it. The button only says what is content. A page whose source is under a dot folder has no Markdown on GitHub Pages ([backlog](../backlog.md)), so its button says the file could not be read.

**Evidence.** The `agent:` checks and `policy: a page cannot fetch from another origin` in `scripts/test-site.mjs`.
