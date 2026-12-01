// 模拟前端 mergeClassMarkers：合并后状态保持
const markers = [
  { id: 'cls-a-2026-09-21', name: '高数', done: true, notify: false, notifiedKey: '2026-09-21-8-0', weather: null },
  { id: 'manual-1', name: '图书馆', done: false, notify: true },
]

const incoming = [
  { id: 'cls-a-2026-09-21', name: '高数', done: false, notify: true, notifiedKey: '', weather: { text: '小雨', tmin: 15, tmax: 24 } },
  { id: 'cls-a-2026-09-28', name: '高数', done: false, notify: true, notifiedKey: '', weather: null },
]

const byId = new Map(markers.map(m => [m.id, m]))
let added = 0
for (const mk of incoming) {
  const old = byId.get(mk.id)
  if (old) byId.set(mk.id, { ...old, ...mk, done: old.done, notify: old.notify, notifiedKey: old.notifiedKey })
  else { byId.set(mk.id, mk); added += 1 }
}
const next = Array.from(byId.values())

console.log('新增:', added, '（期望 1）')
console.log('总数:', next.length, '（期望 3）')
const kept = next.find(m => m.id === 'cls-a-2026-09-21')
console.log('已完成状态保留:', kept.done === true, '（期望 true）')
console.log('提醒开关保留:', kept.notify === false, '（期望 true）')
console.log('已提醒标记保留:', kept.notifiedKey === '2026-09-21-8-0')
console.log('天气已更新:', kept.weather && kept.weather.text === '小雨')
const manual = next.find(m => m.id === 'manual-1')
console.log('手动标记未受影响:', !!manual)
const ok = added === 1 && next.length === 3 && kept.done && !kept.notify && kept.notifiedKey === '2026-09-21-8-0' && manual
console.log(ok ? '\n✓ 合并逻辑正确' : '\n✗ 合并逻辑有问题')
process.exit(ok ? 0 : 1)
