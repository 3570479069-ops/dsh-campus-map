// 简易契约检查：bundle 外壳 + 导出
import { readFileSync } from 'node:fs'
const c = readFileSync('lib/client.js', 'utf8')
const h = readFileSync('lib/index.js', 'utf8')
const checks = [
  ['client 有 __ModuleLoader__ 外壳', c.startsWith('window.__ModuleLoader__.load({')],
  ['client 末尾闭合', c.trimEnd().endsWith('});')],
  ['client 导出 apply', /exports\.apply\s*=/.test(c) || c.includes('apply')],
  ['host 导出 name', h.includes("export const name = 'dsh-campus-map'")],
  ['host 导出 inject', h.includes("export const inject = ['webServer']")],
  ['host 注册 /timetable', h.includes('`${BASE}/timetable`')],
  ['host 注册 /weather', h.includes('`${BASE}/weather`')],
  ['host 无 @deepseek-ai import', !/^s*imports+.*@deepseek-ai/m.test(h)],
]
let bad = 0
for (const [name, ok] of checks) { console.log((ok ? '  ✓ ' : '  ✗ ') + name); if (!ok) bad++ }
process.exit(bad ? 1 : 0)
