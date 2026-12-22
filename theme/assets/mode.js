// Runs before the first paint, so a saved dark mode doesn't flash white.
(() => {
  const root = document.documentElement
  let mode = null
  try { mode = localStorage.getItem('hemadoc-mode') } catch {}
  if (mode !== 'light' && mode !== 'dark') mode = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  root.dataset.mode = mode
  root.dataset.js = ''
})()
