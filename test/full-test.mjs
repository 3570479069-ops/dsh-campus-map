import * as T from '../src/timetable.js'

let pass = 0, fail = 0
const eq = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  if (ok) { pass++ } else { fail++; console.log(`  ✗ ${name}\n      got: ${JSON.stringify(got)}\n     want: ${JSON.stringify(want)}`) }
}
const ok = (name, cond) => { if (cond) pass++; else { fail++; console.log(`  ✗ ${name}`) } }

console.log('— 日期 —')
eq('weekOf 第1周', T.weekOf('2026-09-07', '2026-09-07'), 1)
eq('weekOf 第3周', T.weekOf('2026-09-21', '2026-09-07'), 3)
eq('weekOf 周日仍属本周', T.weekOf('2026-09-13', '2026-09-07'), 1)
eq('mondayOf 周三→周一', T.mondayOf('2026-09-23'), '2026-09-21')
eq('mondayOf 周日→周一', T.mondayOf('2026-09-27'), '2026-09-21')
eq('addDays 跨月', T.addDays('2026-09-30', 2), '2026-10-02')
eq('addDays 跨年', T.addDays('2026-12-31', 1), '2027-01-01')

console.log('— 周几 —')
eq('周一', T.parseWeekday('周一'), 1)
eq('星期日', T.parseWeekday('星期日'), 7)
eq('礼拜天', T.parseWeekday('礼拜天'), 7)
eq('周3', T.parseWeekday('周3'), 3)
eq('Mon', T.parseWeekday('Mon'), 1)
eq('星期四', T.parseWeekday('星期四'), 4)
eq('无', T.parseWeekday('博文馆'), 0)

console.log('— 时间 —')
eq('08:00-09:40', T.parseClockRange('08:00-09:40'), { sh: 8, sm: 0, eh: 9, em: 40 })
eq('8:00~9:40', T.parseClockRange('8:00~9:40'), { sh: 8, sm: 0, eh: 9, em: 40 })
eq('19：00至20：40', T.parseClockRange('19：00至20：40'), { sh: 19, sm: 0, eh: 20, em: 40 })
eq('第1-2节', T.parseClockRange('第1-2节'), { sh: 8, sm: 0, eh: 9, em: 40 })
eq('第5节', T.parseClockRange('第5节'), { sh: 14, sm: 0, eh: 14, em: 45 })
eq('第99节 越界', T.parseClockRange('第99节'), null)

console.log('— 周次 —')
eq('1-16周', T.parseWeeks('1-16周'), { start: 1, end: 16, parity: 'all' })
eq('第3-8周', T.parseWeeks('第3-8周'), { start: 3, end: 8, parity: 'all' })
eq('单周', T.parseWeeks('单周'), { start: 1, end: 20, parity: 'odd' })
eq('1-8周（双）', T.parseWeeks('1-8周（双）'), { start: 1, end: 8, parity: 'even' })
eq('5周', T.parseWeeks('5周'), { start: 5, end: 5, parity: 'all' })
eq('周次标签', T.weekLabel({ start: 1, end: 16, parity: 'all' }), '1-16周')
eq('单周标签', T.weekLabel({ start: 1, end: 8, parity: 'odd' }), '1-8周（单）')

console.log('— 教材 —')
eq('顿号分隔', T.parseBooks('教材：高等数学、习题册'), ['高等数学', '习题册'])
eq('书名号', T.parseBooks('带《工程力学》和《材料力学》'), ['工程力学', '材料力学'])
eq('无', T.parseBooks('博文馆302'), [])

console.log('— 文本解析 —')
const r1 = T.parseTimetableText('周一 08:00-09:40 高等数学 博文馆302 张老师 1-16周 教材：高等数学、习题册')
eq('1 门课', r1.courses.length, 1)
eq('课名', r1.courses[0].name, '高等数学')
eq('教室', r1.courses[0].room, '博文馆302')
eq('教师', r1.courses[0].teacher, '张老师')
eq('教材', r1.courses[0].books, ['高等数学', '习题册'])

const r2 = T.parseTimetableText('# 注释\n\n周三 第3-4节 体育 体育馆')
eq('跳注释空行', r2.courses.length, 1)
eq('节次换算', [r2.courses[0].sh, r2.courses[0].sm, r2.courses[0].eh, r2.courses[0].em], [10, 0, 11, 40])

const r3 = T.parseTimetableText('没有周几的一行')
eq('缺周几报错', r3.errors.length, 1)
eq('缺周几无课', r3.courses.length, 0)

eq('去重', T.parseTimetableText('周一 08:00-09:40 高数 A101\n周一 08:00-09:40 高数 A101').courses.length, 1)

console.log('— ICS —')
const BS = String.fromCharCode(92)
const ics = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'SUMMARY:大学物理', 'DTSTART:20260907T080000',
  'DTEND:20260907T094000', 'LOCATION:博文馆201', 'DESCRIPTION:教师：赵老师' + BS + 'n教材：大学物理',
  'RRULE:FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20261220T000000', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
const icsR = T.parseIcs(ics, { termStart: '2026-09-07' })
eq('ICS 两节课', icsR.courses.length, 2)
eq('ICS 周几', icsR.courses.map(c => c.weekday).sort(), [1, 3])
eq('ICS 教师', icsR.courses[0].teacher, '赵老师')
eq('ICS 教材', icsR.courses[0].books, ['大学物理'])
eq('ICS 教室', icsR.courses[0].room, '博文馆201')
ok('ICS 周次截止', icsR.courses[0].weeks.end >= 14)

console.log('— 是否上课 —')
const c = { weekday: 1, weeks: { start: 3, end: 8, parity: 'all' } }
ok('第3周一上课', T.courseOccursOn(c, '2026-09-21', '2026-09-07'))
ok('第2周一不上', !T.courseOccursOn(c, '2026-09-14', '2026-09-07'))
ok('第3周三不上', !T.courseOccursOn(c, '2026-09-23', '2026-09-07'))
ok('第9周一不上', !T.courseOccursOn(c, '2026-11-02', '2026-09-07'))
const odd = { weekday: 1, weeks: { start: 1, end: 16, parity: 'odd' } }
ok('单周第3周上', T.courseOccursOn(odd, '2026-09-21', '2026-09-07'))
ok('单周第4周不上', !T.courseOccursOn(odd, '2026-09-28', '2026-09-07'))

console.log('— 生成行程 —')
const courses = [
  { id: 'a', name: '高数', room: 'A101', weekday: 1, sh: 8, sm: 0, eh: 9, em: 40, weeks: { start: 1, end: 16, parity: 'all' }, books: ['高数书'], lng: 117.1, lat: 36.6 },
  { id: 'b', name: '英语', room: 'B202', weekday: 3, sh: 10, sm: 0, eh: 11, em: 40, weeks: { start: 1, end: 16, parity: 'all' }, books: [], lng: 117.1, lat: 36.6 },
]
const ms = T.buildClassMarkers({ courses, termStart: '2026-09-07', fromDate: '2026-09-21', days: 7, now: 0 })
eq('7 天里 2 条', ms.length, 2)
eq('按时间排序', ms.map(m => m.time.date), ['2026-09-21', '2026-09-23'])
eq('id 幂等', ms[0].id, 'cls-a-2026-09-21')
eq('source', ms[0].source, 'timetable')
eq('kind 是 trip', ms[0].kind, 'trip')
ok('备注含带书', ms[0].detail.includes('带书：高数书'))
ok('备注含无预报', ms[0].detail.includes('暂无预报'))
eq('notify 默认开', ms[0].notify, true)
eq('done 默认否', ms[0].done, false)

// 天气注入
const weather = { '2026-09-21': { tmin: 15, tmax: 24, code: 61, pop: 70, hourly: [{ h: 7, t: 16, code: 61, pop: 70 }, { h: 9, t: 18, code: 61, pop: 70 }] } }
const ms2 = T.buildClassMarkers({ courses, termStart: '2026-09-07', fromDate: '2026-09-21', days: 7, weather, now: 0 })
ok('备注含天气', ms2[0].detail.includes('小雨 15~24℃（上课时 16℃）'))
ok('备注含带伞', ms2[0].detail.includes('带伞'))
eq('weather 对象', ms2[0].weather.text, '小雨')
eq('上课小时温度', ms2[0].weather.tHour, 16)

console.log('— 提醒摘要 —')
eq('摘要含教室书天气', T.remindSummary(ms2[0]), 'A101 · 带书 高数书 · 小雨 15~24℃')

console.log(`\n结果：${pass} 通过，${fail} 失败`)
process.exit(fail ? 1 : 0)
