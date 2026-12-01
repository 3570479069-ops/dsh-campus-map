/**
 * 课表解析 + 周次计算 + 天气文案。
 *
 * 纯函数模块：浏览器半直接 import，Node 里也能单独跑测试，不依赖 React / DOM。
 */

export const WEEKDAY_NAMES = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日']

/** 没写具体时间、只写「第1-2节」时用的默认节次表。 */
export const DEFAULT_PERIODS = [
  [8, 0, 8, 45], [8, 55, 9, 40], [10, 0, 10, 45], [10, 55, 11, 40],
  [14, 0, 14, 45], [14, 55, 15, 40], [16, 0, 16, 45], [16, 55, 17, 40],
  [19, 0, 19, 45], [19, 55, 20, 40], [20, 50, 21, 35], [21, 45, 22, 30],
]

const WD_AR = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 }
const WD_EN = { mon: 1, tue: 2, tues: 2, wed: 3, thu: 4, thur: 4, thurs: 4, fri: 5, sat: 6, sun: 7 }

export function pad2(n) { return String(n).padStart(2, '0') }
export function fmtClock(h, m) { return `${pad2(h)}:${pad2(m)}` }

/* ── 日期 ───────────────────────────────────────────── */

export function parseDate(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || '').trim())
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

export function fmtDate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function addDays(dateStr, n) {
  const d = parseDate(dateStr)
  if (!d) return ''
  d.setDate(d.getDate() + n)
  return fmtDate(d)
}

/** 取这一周（周一为首）的周一。 */
export function mondayOf(dateStr) {
  const d = parseDate(dateStr)
  if (!d) return ''
  const dow = d.getDay() || 7
  d.setDate(d.getDate() - (dow - 1))
  return fmtDate(d)
}

/** 第几教学周（1 起），termStart 必须是第 1 周周一。 */
export function weekOf(dateStr, termStart) {
  const d = parseDate(dateStr)
  const t = parseDate(termStart)
  if (!d || !t) return 0
  const diff = Math.round((d.getTime() - t.getTime()) / 86400000)
  return Math.floor(diff / 7) + 1
}

/* ── 课表字段 ───────────────────────────────────────── */

export function parseWeekday(text) {
  const s = String(text || '').trim()
  if (!s) return 0
  let m = s.match(/^(?:周|星期|礼拜)\s*([一二三四五六日天])/)
  if (m) return WD_AR[m[1]]
  m = s.match(/^(?:周|星期|礼拜)\s*([1-7])(?![0-9])/)
  if (m) return Number(m[1])
  m = s.match(/^(mon|tues|tue|wed|thurs|thur|thu|fri|sat|sun)/i)
  if (m) return WD_EN[m[1].toLowerCase()] || 0
  return 0
}

/** 08:00-09:40 / 8:00~9:40 / 第1-2节 → { sh, sm, eh, em } */
export function parseClockRange(text, periods) {
  const s = String(text || '')
  const clock = s.match(/(\d{1,2})\s*[:：]\s*(\d{2})\s*(?:-|~|–|—|至|到)\s*(\d{1,2})\s*[:：]\s*(\d{2})/)
  if (clock) {
    const sh = Number(clock[1]); const sm = Number(clock[2])
    const eh = Number(clock[3]); const em = Number(clock[4])
    if (sh < 24 && eh < 24 && sm < 60 && em < 60) return { sh, sm, eh, em }
  }
  const period = s.match(/第\s*(\d{1,2})\s*(?:-|~|–|—|至|到)\s*(\d{1,2})\s*节/)
  if (period) {
    const table = periods || DEFAULT_PERIODS
    const a = table[Number(period[1]) - 1]
    const b = table[Number(period[2]) - 1]
    if (a && b) return { sh: a[0], sm: a[1], eh: b[2], em: b[3] }
  }
  const one = s.match(/第\s*(\d{1,2})\s*节/)
  if (one) {
    const table = periods || DEFAULT_PERIODS
    const a = table[Number(one[1]) - 1]
    if (a) return { sh: a[0], sm: a[1], eh: a[2], em: a[3] }
  }
  return null
}

/**
 * 周次：1-16周 / 第3-8周 / 单周 / 双周 / 5周 / 1-15周（单）
 * 返回 { start, end, parity }，parity 取 'all' | 'odd' | 'even'
 */
export function parseWeeks(text) {
  const s = String(text || '')
  let parity = 'all'
  if (/单周|单数周|\(单\)|（单）/.test(s)) parity = 'odd'
  else if (/双周|双数周|\(双\)|（双）/.test(s)) parity = 'even'
  const range = s.match(/(\d{1,2})\s*(?:-|~|–|—|至|到)\s*(\d{1,2})\s*周/)
  if (range) return { start: Number(range[1]), end: Number(range[2]), parity }
  const single = s.match(/(\d{1,2})\s*周/)
  if (single) return { start: Number(single[1]), end: Number(single[1]), parity }
  return { start: 1, end: 20, parity }
}

export function weekLabel(weeks) {
  if (!weeks) return ''
  const { start, end, parity } = weeks
  const base = start === end ? `第${start}周` : `${start}-${end}周`
  if (parity === 'odd') return `${base}（单）`
  if (parity === 'even') return `${base}（双）`
  return base
}

export function parseBooks(text) {
  const m = String(text || '').match(/(?:教材|书籍|带书|课本)\s*[:：]?\s*(.+)$/)
  if (!m) {
    const bracket = String(text || '').match(/[《]([^》]+)[》]/g)
    if (bracket && bracket.length) return bracket.map(x => x.replace(/[《》]/g, '').trim()).filter(Boolean)
    return []
  }
  return m[1]
    .split(/[、,，;；/|]+/)
    .map(x => x.replace(/[《》]/g, '').trim())
    .filter(x => x && x.length < 60)
}

function courseId(name, weekday, sh, sm) {
  const raw = `${name}|${weekday}|${sh}:${sm}`
  let h = 0
  for (let i = 0; i < raw.length; i++) h = (h * 31 + raw.charCodeAt(i)) >>> 0
  return `crs-${h.toString(36)}`
}

function makeCourse(f) {
  const course = {
    id: courseId(f.name, f.weekday, f.sh, f.sm),
    name: f.name,
    teacher: f.teacher || '',
    room: f.room || '',
    weekday: f.weekday,
    sh: f.sh, sm: f.sm, eh: f.eh, em: f.em,
    start: fmtClock(f.sh, f.sm),
    end: fmtClock(f.eh, f.em),
    weeks: f.weeks || { start: 1, end: 20, parity: 'all' },
    books: f.books || [],
    lng: f.lng, lat: f.lat, placeName: f.placeName || '',
  }
  if (f.once) course.once = f.once
  return course
}

/* ── 文本课表 ───────────────────────────────────────── */

export function parseTimetableText(text, options = {}) {
  const periods = options.periods || DEFAULT_PERIODS
  const courses = []
  const errors = []
  const lines = String(text || '').split(/\r?\n/)

  lines.forEach((raw, idx) => {
    const line = raw.trim()
    if (!line || line.startsWith('#') || line.startsWith('//')) return
    if (/课程名称/.test(line) && /上课时间|教师/.test(line)) return

    const weekday = parseWeekday(line)
    if (!weekday) { errors.push(`第 ${idx + 1} 行：没找到「周一…周日」`); return }
    const clock = parseClockRange(line, periods)
    if (!clock) { errors.push(`第 ${idx + 1} 行：没找到时间（08:00-09:40 或 第1-2节）`); return }

    let rest = line
    rest = rest.replace(/^(?:周|星期|礼拜)\s*([一二三四五六日天]|[1-7])/, ' ')
    rest = rest.replace(/^(mon|tues|tue|wed|thurs|thur|thu|fri|sat|sun)/i, ' ')
    rest = rest.replace(/\d{1,2}\s*[:：]\s*\d{2}\s*(?:-|~|–|—|至|到)\s*\d{1,2}\s*[:：]\s*\d{2}/, ' ')
    rest = rest.replace(/第\s*\d{1,2}\s*(?:-|~|–|—|至|到)\s*\d{1,2}\s*节/, ' ')
    rest = rest.replace(/第\s*\d{1,2}\s*节/, ' ')
    rest = rest.replace(/第?\s*\d{1,2}\s*(?:-|~|–|—|至|到)\s*\d{1,2}\s*周\s*(?:[（(]?\s*[单双]\s*周?\s*[)）]?)?/, ' ')
    rest = rest.replace(/第?\s*\d{1,2}\s*周/, ' ')
    rest = rest.replace(/[（(]?\s*[单双]\s*周\s*[)）]?/g, ' ')

    const books = parseBooks(rest)
    rest = rest.replace(/(?:教材|书籍|带书|课本)\s*[:：]?\s*.+$/, ' ')

    let teacher = ''
    const tm = rest.match(/(?:教师|老师|任课)\s*[:：]?\s*([^\s|,，]+)/)
    if (tm) { teacher = tm[1]; rest = rest.replace(tm[0], ' ') }
    let room = ''
    const rm = rest.match(/(?:教室|地点|上课地点)\s*[:：]?\s*([^\s|,，]+)/)
    if (rm) { room = rm[1]; rest = rest.replace(rm[0], ' ') }

    const segs = rest.split(/\s{2,}|\t|\|/).map(x => x.trim()).filter(Boolean)
    let parts = segs
    if (parts.length < 2) parts = rest.split(/\s+/).map(x => x.trim()).filter(Boolean)

    const name = parts[0] || ''
    if (!name) { errors.push(`第 ${idx + 1} 行：没找到课程名`); return }
    if (!room && parts[1]) room = parts[1]
    if (!teacher && parts[2]) teacher = parts[2]

    courses.push(makeCourse({
      name, teacher, room, weekday,
      sh: clock.sh, sm: clock.sm, eh: clock.eh, em: clock.em,
      books, weeks: parseWeeks(line),
    }))
  })

  return { courses: dedupeCourses(courses), errors }
}

/* ── ICS 日历 ───────────────────────────────────────── */

function unfoldIcs(src) {
  const out = []
  String(src || '').replace(/\r\n/g, '\n').split('\n').forEach(line => {
    if (/^[ \t]/.test(line) && out.length) out[out.length - 1] += line.slice(1)
    else out.push(line)
  })
  return out
}

function icsDate(value) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?/.exec(String(value || '').trim())
  if (!m) return null
  return {
    date: `${m[1]}-${m[2]}-${m[3]}`,
    hour: m[4] ? Number(m[4]) : 8,
    minute: m[5] ? Number(m[5]) : 0,
  }
}

function parseRRule(value) {
  const out = {}
  String(value || '').split(';').forEach(pair => {
    const i = pair.indexOf('=')
    if (i > 0) out[pair.slice(0, i).toUpperCase()] = pair.slice(i + 1)
  })
  return out
}

export function parseIcs(text, options = {}) {
  const courses = []
  const errors = []
  const lines = unfoldIcs(text)
  const events = []
  let cur = null
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') cur = {}
    else if (line === 'END:VEVENT') { if (cur) events.push(cur); cur = null }
    else if (cur) {
      const i = line.indexOf(':')
      if (i < 0) continue
      const head = line.slice(0, i)
      cur[head.split(';')[0].toUpperCase()] = { head, value: line.slice(i + 1) }
    }
  }
  if (!events.length) { errors.push('没有找到 VEVENT，确认粘贴的是 .ics 内容'); return { courses, errors } }

  const weekdaysEn = { MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6, SU: 7 }

  for (const ev of events) {
    const name = (ev.SUMMARY && ev.SUMMARY.value || '').trim()
    if (!name) { errors.push('有一条日程没有标题，已跳过'); continue }
    const start = icsDate(ev.DTSTART && ev.DTSTART.value)
    if (!start) { errors.push(`「${name}」没有可用的开始时间，已跳过`); continue }
    const end = icsDate(ev.DTEND && ev.DTEND.value) || start
    const location = (ev.LOCATION && ev.LOCATION.value || '').trim()
    const desc = String(ev.DESCRIPTION && ev.DESCRIPTION.value || '').replace(/\\n/g, '\n')

    let teacher = ''
    const tm = desc.match(/(?:教师|老师)\s*[:：]\s*([^\n;]+)/)
    if (tm) teacher = tm[1].trim()
    const books = parseBooks(desc)

    const rrule = ev.RRULE ? parseRRule(ev.RRULE.value) : null
    let weekdays = []
    if (rrule && rrule.BYDAY) {
      weekdays = rrule.BYDAY.split(',').map(x => weekdaysEn[x.trim().slice(-2).toUpperCase()]).filter(Boolean)
    }
    if (!weekdays.length) {
      const d = parseDate(start.date)
      weekdays = [d ? (d.getDay() || 7) : 1]
    }

    let weeks = { start: 1, end: 20, parity: 'all' }
    if (rrule && options.termStart) {
      if (rrule.UNTIL) {
        const until = icsDate(rrule.UNTIL)
        if (until) {
          const endWeek = weekOf(until.date, options.termStart)
          if (endWeek > 0) weeks = { start: 1, end: endWeek, parity: 'all' }
        }
      } else if (rrule.COUNT) {
        const firstWeek = weekOf(start.date, options.termStart)
        const count = Number(rrule.COUNT)
        if (firstWeek > 0 && count > 0) {
          weeks = { start: firstWeek, end: firstWeek + Math.ceil(count / weekdays.length) - 1, parity: 'all' }
        }
      }
    }

    for (const weekday of weekdays) {
      courses.push(makeCourse({
        name, teacher, room: location, weekday,
        sh: start.hour, sm: start.minute, eh: end.hour, em: end.minute,
        books, weeks,
        once: rrule ? undefined : start.date,
      }))
    }
  }

  return { courses: dedupeCourses(courses), errors }
}

export function parseTimetableAny(text, options = {}) {
  const raw = String(text || '')
  if (/BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(raw)) return { ...parseIcs(raw, options), format: 'ics' }
  const trimmed = raw.trim()
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const json = JSON.parse(trimmed)
      const list = Array.isArray(json) ? json : (json.courses || [])
      if (Array.isArray(list)) {
        const courses = list.map(c => makeCourse({
          name: c.name || c.title,
          teacher: c.teacher,
          room: c.room || c.location,
          weekday: Number(c.weekday) || 1,
          sh: c.sh != null ? Number(c.sh) : 8, sm: c.sm != null ? Number(c.sm) : 0,
          eh: c.eh != null ? Number(c.eh) : 9, em: c.em != null ? Number(c.em) : 40,
          weeks: c.weeks, books: c.books,
        })).filter(c => c.name)
        return { courses: dedupeCourses(courses), errors: [], format: 'json' }
      }
    } catch { /* 落到文本解析 */ }
  }
  return { ...parseTimetableText(raw, options), format: 'text' }
}

export function dedupeCourses(courses) {
  const seen = new Map()
  for (const c of courses) {
    if (!c || !c.name) continue
    const key = `${c.name}|${c.weekday}|${c.start}|${c.room || ''}`
    if (!seen.has(key)) seen.set(key, c)
  }
  return Array.from(seen.values())
}

/* ── 天气文案 ───────────────────────────────────────── */

const WMO = {
  0: '晴', 1: '晴间多云', 2: '多云', 3: '阴',
  45: '雾', 48: '雾凇',
  51: '小毛毛雨', 53: '毛毛雨', 55: '大毛毛雨',
  56: '冻毛毛雨', 57: '强冻毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨',
  66: '冻雨', 67: '强冻雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '米雪',
  80: '阵雨', 81: '强阵雨', 82: '暴雨',
  85: '阵雪', 86: '强阵雪',
  95: '雷阵雨', 96: '雷阵雨伴冰雹', 99: '强雷暴伴冰雹',
}

export function wmoText(code) {
  return WMO[Number(code)] || '未知天气'
}

export function wmoIcon(code) {
  const c = Number(code)
  if (c === 0 || c === 1) return '☀️'
  if (c === 2) return '⛅'
  if (c === 3) return '☁️'
  if (c === 45 || c === 48) return '🌫️'
  if (c >= 51 && c <= 67) return '🌦️'
  if (c >= 71 && c <= 77) return '❄️'
  if (c >= 80 && c <= 82) return '🌧️'
  if (c >= 85 && c <= 86) return '🌨️'
  if (c >= 95) return '⛈️'
  return '🌡️'
}

export function weatherTip({ code, tmin, tmax, tHour, pop }) {
  const tips = []
  if (Number(pop) >= 50) tips.push('带伞')
  const c = Number(code)
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) tips.push('注意防滑')
  if (Number(tmin) <= 0) tips.push('路面可能结冰')
  if (Number(tmin) <= 5) tips.push('穿厚外套')
  else if (Number(tmax) >= 30) tips.push('防晒多带水')
  else if (Number(tmax) >= 24) tips.push('短袖即可')
  if (Number(tHour) <= 5) tips.push('早晨偏冷')
  return tips.join('，')
}

/** 从日数据里取上课那个小时的天气。 */
export function weatherAtHour(day, hour) {
  if (!day) return null
  const points = Array.isArray(day.hourly) ? day.hourly : []
  let point = null
  for (const p of points) { if (Number(p.h) <= hour) point = p; else break }
  const tHour = point && Number.isFinite(Number(point.t)) ? Math.round(Number(point.t)) : null
  const code = point && Number.isFinite(Number(point.code)) ? Number(point.code) : day.code
  const pop = point && Number.isFinite(Number(point.pop)) ? Number(point.pop) : day.pop
  return {
    text: wmoText(code),
    icon: wmoIcon(code),
    tmin: Math.round(Number(day.tmin)),
    tmax: Math.round(Number(day.tmax)),
    tHour,
    pop: Number.isFinite(Number(pop)) ? Math.round(Number(pop)) : null,
    code: Number(code),
    tip: weatherTip({ code, tmin: day.tmin, tmax: day.tmax, tHour, pop }),
  }
}

export function weatherLine(w) {
  if (!w) return ''
  const temp = w.tHour != null ? `${w.tmin}~${w.tmax}℃（上课时 ${w.tHour}℃）` : `${w.tmin}~${w.tmax}℃`
  const pop = w.pop != null ? `，降水 ${w.pop}%` : ''
  const tip = w.tip ? `，${w.tip}` : ''
  return `${w.text} ${temp}${pop}${tip}`
}

/** 上课备注：教师 / 带书 / 天气 都在这里，分享和导出时一并带走。 */
export function buildClassDetail(course, weather) {
  const lines = []
  if (course.teacher) lines.push(`教师：${course.teacher}`)
  if (Array.isArray(course.books) && course.books.length) lines.push(`带书：${course.books.join('、')}`)
  else lines.push('带书：未指定')
  if (weather) lines.push(`天气：${weatherLine(weather)}`)
  else lines.push('天气：暂无预报（开课前 3 天可查）')
  return lines.join('\n')
}

/* ── 生成行程标记 ───────────────────────────────────── */

export function courseOccursOn(course, dateStr, termStart) {
  if (!course) return false
  if (course.once) return course.once === dateStr
  const d = parseDate(dateStr)
  if (!d) return false
  if ((d.getDay() || 7) !== Number(course.weekday)) return false
  const week = weekOf(dateStr, termStart)
  if (week <= 0) return false
  const w = course.weeks || { start: 1, end: 20, parity: 'all' }
  if (week < w.start || week > w.end) return false
  if (w.parity === 'odd' && week % 2 === 0) return false
  if (w.parity === 'even' && week % 2 === 1) return false
  return true
}

/**
 * 把课表展开成上课行程。
 * 返回的 marker 结构与现有 markers.json 兼容，只多了 courseId / source / books / weather。
 */
export function buildClassMarkers(options) {
  const {
    courses = [], termStart = '', fromDate = '', days = 14,
    weather = null, fallback = null, now = null,
  } = options
  const out = []
  for (let i = 0; i < days; i++) {
    const date = addDays(fromDate, i)
    if (!date) continue
    for (const course of courses) {
      if (!courseOccursOn(course, date, termStart)) continue
      const y = Number(date.slice(0, 4)); const mo = Number(date.slice(5, 7)); const da = Number(date.slice(8, 10))
      const startAt = new Date(y, mo - 1, da, Number(course.sh), Number(course.sm), 0)
      const endAt = new Date(y, mo - 1, da, Number(course.eh), Number(course.em), 0)
      if (now && endAt.getTime() < now) continue

      const lng = Number.isFinite(Number(course.lng)) ? Number(course.lng) : (fallback ? fallback.lng : null)
      const lat = Number.isFinite(Number(course.lat)) ? Number(course.lat) : (fallback ? fallback.lat : null)
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue

      const day = weather ? weather[date] : null
      const w = day ? weatherAtHour(day, Number(course.sh)) : null

      out.push({
        id: `cls-${course.id}-${date}`,
        kind: 'trip',
        name: course.name,
        address: course.room || (course.placeName || ''),
        lng, lat,
        time: { hour: Number(course.sh), minute: Number(course.sm), date },
        endTime: { hour: Number(course.eh), minute: Number(course.em) },
        detail: buildClassDetail(course, w),
        books: Array.isArray(course.books) ? course.books.slice() : [],
        weather: w,
        courseId: course.id,
        source: 'timetable',
        week: weekOf(date, termStart),
        done: false,
        notify: true,
        notifiedKey: '',
        createdAt: startAt.getTime(),
      })
    }
  }
  const key = (m) => `${m.time.date} ${pad2(m.time.hour)}:${pad2(m.time.minute)} ${m.name}`
  return out.sort((a, b) => key(a).localeCompare(key(b)))
}

/** 提醒里那一行摘要：地点 · 带书 · 天气 */
export function remindSummary(mk) {
  const parts = []
  if (mk.address) parts.push(mk.address)
  if (Array.isArray(mk.books) && mk.books.length) parts.push(`带书 ${mk.books.join('、')}`)
  if (mk.weather && mk.weather.text) parts.push(`${mk.weather.text} ${mk.weather.tmin}~${mk.weather.tmax}℃`)
  if (!parts.length && mk.detail) parts.push(String(mk.detail).replace(/\n+/g, ' · '))
  return parts.join(' · ')
}
