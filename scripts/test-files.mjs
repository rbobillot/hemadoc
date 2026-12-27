#!/usr/bin/env bun
// What no other step reads. A workflow that is not valid YAML never runs, and GitHub says so only
// after the push. A page with conflict markers still builds. Usage: scripts/test-files.mjs
import './stop-on-error.mjs'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean)
const failures = []
const yaml = files.filter(file => /\.ya?ml$/.test(file))
for (const file of yaml) {
  try {
    const { on, jobs, runs } = Bun.YAML.parse(readFileSync(file, 'utf8'))
    if (file.startsWith('.github/workflows/') && !(on && jobs)) failures.push(`${file}: a workflow needs \`on\` and \`jobs\``)
    if (file === 'action.yml' && !runs) failures.push(`${file}: an action needs \`runs\``)
  } catch (error) { failures.push(`${file}: ${error.message}`) }
}
if (yaml.length < 5) failures.push(`only ${yaml.length} YAML files found: ${yaml}`)
// `git grep` exits with 1 when it finds nothing. `=======` alone can underline a heading in Markdown.
try { failures.push(execFileSync('git', ['grep', '-nIE', '^(<{7}|[|]{7}|>{7})( |$)'], { encoding: 'utf8' }).trim()) } catch (error) { if (error.status !== 1) throw error }
if (failures.length) { console.error(failures.join('\n')); process.exit(1) }
console.log(`ok: test-files (${yaml.length} YAML files, ${files.length} files without conflict markers)`)
