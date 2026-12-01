// 中英文案键必须严格对称，防止某个语言漏翻
import { readFileSync } from 'node:fs'
const s = readFileSync('src/client.jsx', 'utf8')

// 找 const T = { ... } 里的 zh / en 两段
const tStart = s.indexOf('const T = {')
const tEnd = s.indexOf('const CSS')
const block = s.slice(tStart, tEnd)
const zhStart = block.indexOf('zh: {')
const enStart = block.indexOf('en: {')
const zh = block.slice(zhStart, enStart)
const en = block.slice(enStart)

const keys = (text) => {
  const out = new Set()
  const re = /^\s{4}([A-Za-z_][\w]*):/gm
  let m
  while ((m = re.exec(text))) out.add(m[1])
  return out
}
const zk = keys(zh)
const ek = keys(en)
const missingEn = [...zk].filter(k => !ek.has(k))
const missingZh = [...ek].filter(k => !zk.has(k))

console.log('zh 文案键:', zk.size, '| en 文案键:', ek.size)
let bad = 0
if (missingEn.length) { console.log('  ✗ en 缺少:', missingEn.join(', ')); bad++ }
if (missingZh.length) { console.log('  ✗ zh 缺少:', missingZh.join(', ')); bad++ }
if (!bad) console.log('  ✓ 中英文案键对称')

// 每个键都该是字符串或函数，不能是 undefined
const bare = [...zk].filter(k => new RegExp('^\s{4}' + k + ':\s*undefined', 'm').test(zh))
if (bare.length) { console.log('  ✗ 值为 undefined:', bare.join(', ')); bad++ }

process.exit(bad ? 1 : 0)
