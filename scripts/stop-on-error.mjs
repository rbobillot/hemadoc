// Import this first in a script. Bun prints an error that nobody awaits and goes on, so a test could
// still end with "ok" and exit 0. Node stops there, and with this Bun does too.
for (const event of ['uncaughtException', 'unhandledRejection']) {
  process.on(event, error => { console.error(error); process.exit(1) })
}
