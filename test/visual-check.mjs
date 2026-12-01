// 用 jsdom 风格的最简渲染检查：确认 JSX 结构里关键节点齐全
import { readFileSync } from 'node:fs'
const c = readFileSync('lib/client.js', 'utf8')
const must = [
  ['课表视图组件', 'TimetableView'],
  ['地图/课表切换', 'dcm-maintab'],
  ['导入弹窗', 'dcm-modal-mask'],
  ['解析预览', 'dcm-parse-list'],
  ['教材字段', 'booksText'],
  ['天气显示', 'dcm-wx'],
  ['开学日输入', 'ttTermStart'],
  ['生成天数', 'ttDays'],
  ['单双周下拉', 'ttParityOdd'],
]
let bad = 0
for (const [name, token] of must) {
  const ok = c.includes(token)
  console.log((ok ? '  ✓ ' : '  ✗ ') + name)
  if (!ok) bad++
}
process.exit(bad ? 1 : 0)
