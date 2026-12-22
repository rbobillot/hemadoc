# theme

Draws `content.json` and nothing else.

- `theme.blood` writes the HTML. Element ids start with `hd:`, which no heading or author id can, so an author cannot take over a control.
- `assets/` holds the real CSS and JavaScript. `scripts/embed.mjs` copies them into `assets.blood`; the gate fails when they differ.
- Every page reads and navigates without JavaScript. The phone menu is an HTML popover.
- A strict content security policy forbids inline script and style. Keep it: it is the second wall behind the sanitiser.
- The search index is a script, not JSON, because a page opened from the disk cannot fetch.
- One `light-dark()` declaration per colour covers both modes. `scripts/test-site.mjs` measures the contrast of every palette.

Trap: phone emulation widens `innerWidth` when a page overflows. Compare with the width you asked for.
