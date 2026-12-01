// 幂等性：同一时间段反复点「生成行程」不应堆叠
import * as T from '../src/timetable.js'

const courses = [
  { id: 'a', name: '高数', room: 'A101', weekday: 1, sh: 8, sm: 0, eh: 9, em: 40, weeks: { start: 1, end: 16, parity: 'all' }, books: [], lng: 117.1, lat: 36.6 },
]
const opts = { courses, termStart: '2026-09-07', fromDate: '2026-09-21', days: 7, now: 0 }

const first = T.buildClassMarkers(opts)
const second = T.buildClassMarkers(opts)
console.log('第一遍:', first.length, '条')
console.log('第二遍:', second.length, '条')
console.log('id 完全一致:', JSON.stringify(first.map(m => m.id)) === JSON.stringify(second.map(m => m.id)))
console.log('id 列表:', first.map(m => m.id))
