// Logs the size of web/dist and of the data files; fails if the data exceeds the 6 MB budget (REQUIREMENTS §6).
import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
}
const kb = (n) => `${(n / 1024).toFixed(0)} KB`
const dist = walk('dist')
const total = dist.reduce((s, f) => s + statSync(f).size, 0)
const data = dist.filter((f) => f.includes('/data/') || f.includes('\\data\\'))
const dataTotal = data.reduce((s, f) => s + statSync(f).size, 0)
const code = dist.filter((f) => /\.(js|css)$/.test(f))
console.log(`dist total: ${kb(total)} | code (js+css): ${kb(code.reduce((s, f) => s + statSync(f).size, 0))} | data: ${kb(dataTotal)} in ${data.length} files`)
if (dataTotal > 6 * 1024 * 1024) { console.error('Data exceeds the 6 MB budget'); process.exit(1) }
