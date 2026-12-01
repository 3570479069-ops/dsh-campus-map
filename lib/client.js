window.__ModuleLoader__.load({
	id: "dsh-campus-map",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __export = (target, all) => {
		  for (var name2 in all)
		    __defProp(target, name2, { get: all[name2], enumerable: true });
		};
		var __copyProps = (to, from, except, desc) => {
		  if (from && typeof from === "object" || typeof from === "function") {
		    for (let key of __getOwnPropNames(from))
		      if (!__hasOwnProp.call(to, key) && key !== except)
		        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
		  }
		  return to;
		};
		var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

		// src/client.jsx
		var client_exports = {};
		__export(client_exports, {
		  apply: () => apply,
		  inject: () => inject,
		  name: () => name
		});
		module.exports = __toCommonJS(client_exports);
		var import_react2 = require("react");

		// src/places.js
		var CAMPUSES = [
		  {
		    id: "yantai",
		    name: "山东建筑大学（烟台校区）",
		    short: "烟台校区",
		    center: [121.120547, 37.652747],
		    zoom: 16
		  },
		  {
		    id: "jinan",
		    name: "山东建筑大学（济南校本部）",
		    short: "济南本部",
		    center: [117.1858, 36.6827],
		    zoom: 16
		  }
		];
		var PLACES = [
		  // 烟台校区（默认）
		  { id: "yt-campus", campus: "yantai", name: "烟台校区", alias: ["烟台校区", "山东建筑大学烟台", "山建大烟台"], lng: 121.120547, lat: 37.652747 },
		  // 济南本部（保留原词典）
		  { id: "lib", campus: "jinan", name: "图书馆", alias: ["图书馆", "校图书馆"], lng: 117.18791, lat: 36.678666 },
		  { id: "gym", campus: "jinan", name: "体育馆", alias: ["体育馆"], lng: 117.181561, lat: 36.686904 },
		  { id: "meiyuan", campus: "jinan", name: "梅园（宿舍）", alias: ["梅园", "梅一", "梅二"], lng: 117.181256, lat: 36.684398 },
		  { id: "zhuyuan", campus: "jinan", name: "竹园（宿舍）", alias: ["竹园", "竹一", "竹二"], lng: 117.182725, lat: 36.683375 },
		  { id: "liuyuan", campus: "jinan", name: "榴园（宿舍）", alias: ["榴园"], lng: 117.18101, lat: 36.681398 },
		  { id: "yingyuan", campus: "jinan", name: "樱园（宿舍）", alias: ["樱园", "樱二"], lng: 117.186925, lat: 36.684875 },
		  { id: "activity", campus: "jinan", name: "大学生活动中心", alias: ["大学生活动中心", "活动中心", "大活"], lng: 117.181538, lat: 36.68228 },
		  { id: "xinanlou", campus: "jinan", name: "西南楼", alias: ["西南楼", "XA"], lng: 117.1814, lat: 36.6848 },
		  { id: "bowenguan", campus: "jinan", name: "博文馆", alias: ["博文馆", "博文", "博学楼", "博学"], lng: 117.183, lat: 36.6852 }
		];
		function matchPlace(query) {
		  const q = (query || "").replace(/\s+/g, "");
		  if (!q) return null;
		  for (const p of PLACES) {
		    if (p.name === q || (p.alias || []).includes(q)) return p;
		  }
		  for (const p of PLACES) {
		    for (const a of p.alias || []) {
		      if (q.includes(a) || a.includes(q)) return p;
		    }
		  }
		  for (const p of PLACES) {
		    if (q.includes(p.name) || p.name.includes(q)) return p;
		  }
		  return null;
		}

		// src/timetable-view.jsx
		var import_react = require("react");

		// src/timetable.js
		var WEEKDAY_NAMES = ["", "周一", "周二", "周三", "周四", "周五", "周六", "周日"];
		var DEFAULT_PERIODS = [
		  [8, 0, 8, 45],
		  [8, 55, 9, 40],
		  [10, 0, 10, 45],
		  [10, 55, 11, 40],
		  [14, 0, 14, 45],
		  [14, 55, 15, 40],
		  [16, 0, 16, 45],
		  [16, 55, 17, 40],
		  [19, 0, 19, 45],
		  [19, 55, 20, 40],
		  [20, 50, 21, 35],
		  [21, 45, 22, 30]
		];
		var WD_AR = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 };
		var WD_EN = { mon: 1, tue: 2, tues: 2, wed: 3, thu: 4, thur: 4, thurs: 4, fri: 5, sat: 6, sun: 7 };
		function pad2(n) {
		  return String(n).padStart(2, "0");
		}
		function fmtClock(h, m) {
		  return `${pad2(h)}:${pad2(m)}`;
		}
		function parseDate(dateStr) {
		  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || "").trim());
		  if (!m) return null;
		  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
		  return Number.isNaN(d.getTime()) ? null : d;
		}
		function fmtDate(d) {
		  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
		}
		function addDays(dateStr, n) {
		  const d = parseDate(dateStr);
		  if (!d) return "";
		  d.setDate(d.getDate() + n);
		  return fmtDate(d);
		}
		function mondayOf(dateStr) {
		  const d = parseDate(dateStr);
		  if (!d) return "";
		  const dow = d.getDay() || 7;
		  d.setDate(d.getDate() - (dow - 1));
		  return fmtDate(d);
		}
		function weekOf(dateStr, termStart) {
		  const d = parseDate(dateStr);
		  const t = parseDate(termStart);
		  if (!d || !t) return 0;
		  const diff = Math.round((d.getTime() - t.getTime()) / 864e5);
		  return Math.floor(diff / 7) + 1;
		}
		function parseWeekday(text) {
		  const s = String(text || "").trim();
		  if (!s) return 0;
		  let m = s.match(/^(?:周|星期|礼拜)\s*([一二三四五六日天])/);
		  if (m) return WD_AR[m[1]];
		  m = s.match(/^(?:周|星期|礼拜)\s*([1-7])(?![0-9])/);
		  if (m) return Number(m[1]);
		  m = s.match(/^(mon|tues|tue|wed|thurs|thur|thu|fri|sat|sun)/i);
		  if (m) return WD_EN[m[1].toLowerCase()] || 0;
		  return 0;
		}
		function parseClockRange(text, periods) {
		  const s = String(text || "");
		  const clock = s.match(/(\d{1,2})\s*[:：]\s*(\d{2})\s*(?:-|~|–|—|至|到)\s*(\d{1,2})\s*[:：]\s*(\d{2})/);
		  if (clock) {
		    const sh = Number(clock[1]);
		    const sm = Number(clock[2]);
		    const eh = Number(clock[3]);
		    const em = Number(clock[4]);
		    if (sh < 24 && eh < 24 && sm < 60 && em < 60) return { sh, sm, eh, em };
		  }
		  const period = s.match(/第\s*(\d{1,2})\s*(?:-|~|–|—|至|到)\s*(\d{1,2})\s*节/);
		  if (period) {
		    const table = periods || DEFAULT_PERIODS;
		    const a = table[Number(period[1]) - 1];
		    const b = table[Number(period[2]) - 1];
		    if (a && b) return { sh: a[0], sm: a[1], eh: b[2], em: b[3] };
		  }
		  const one = s.match(/第\s*(\d{1,2})\s*节/);
		  if (one) {
		    const table = periods || DEFAULT_PERIODS;
		    const a = table[Number(one[1]) - 1];
		    if (a) return { sh: a[0], sm: a[1], eh: a[2], em: a[3] };
		  }
		  return null;
		}
		function parseWeeks(text) {
		  const s = String(text || "");
		  let parity = "all";
		  if (/单周|单数周|\(单\)|（单）/.test(s)) parity = "odd";
		  else if (/双周|双数周|\(双\)|（双）/.test(s)) parity = "even";
		  const range = s.match(/(\d{1,2})\s*(?:-|~|–|—|至|到)\s*(\d{1,2})\s*周/);
		  if (range) return { start: Number(range[1]), end: Number(range[2]), parity };
		  const single = s.match(/(\d{1,2})\s*周/);
		  if (single) return { start: Number(single[1]), end: Number(single[1]), parity };
		  return { start: 1, end: 20, parity };
		}
		function weekLabel(weeks) {
		  if (!weeks) return "";
		  const { start, end, parity } = weeks;
		  const base = start === end ? `第${start}周` : `${start}-${end}周`;
		  if (parity === "odd") return `${base}（单）`;
		  if (parity === "even") return `${base}（双）`;
		  return base;
		}
		function parseBooks(text) {
		  const m = String(text || "").match(/(?:教材|书籍|带书|课本)\s*[:：]?\s*(.+)$/);
		  if (!m) {
		    const bracket = String(text || "").match(/[《]([^》]+)[》]/g);
		    if (bracket && bracket.length) return bracket.map((x) => x.replace(/[《》]/g, "").trim()).filter(Boolean);
		    return [];
		  }
		  return m[1].split(/[、,，;；/|]+/).map((x) => x.replace(/[《》]/g, "").trim()).filter((x) => x && x.length < 60);
		}
		function courseId(name2, weekday, sh, sm) {
		  const raw = `${name2}|${weekday}|${sh}:${sm}`;
		  let h = 0;
		  for (let i = 0; i < raw.length; i++) h = h * 31 + raw.charCodeAt(i) >>> 0;
		  return `crs-${h.toString(36)}`;
		}
		function makeCourse(f) {
		  const course = {
		    id: courseId(f.name, f.weekday, f.sh, f.sm),
		    name: f.name,
		    teacher: f.teacher || "",
		    room: f.room || "",
		    weekday: f.weekday,
		    sh: f.sh,
		    sm: f.sm,
		    eh: f.eh,
		    em: f.em,
		    start: fmtClock(f.sh, f.sm),
		    end: fmtClock(f.eh, f.em),
		    weeks: f.weeks || { start: 1, end: 20, parity: "all" },
		    books: f.books || [],
		    lng: f.lng,
		    lat: f.lat,
		    placeName: f.placeName || ""
		  };
		  if (f.once) course.once = f.once;
		  return course;
		}
		function parseTimetableText(text, options = {}) {
		  const periods = options.periods || DEFAULT_PERIODS;
		  const courses = [];
		  const errors = [];
		  const lines = String(text || "").split(/\r?\n/);
		  lines.forEach((raw, idx) => {
		    const line = raw.trim();
		    if (!line || line.startsWith("#") || line.startsWith("//")) return;
		    if (/课程名称/.test(line) && /上课时间|教师/.test(line)) return;
		    const weekday = parseWeekday(line);
		    if (!weekday) {
		      errors.push(`第 ${idx + 1} 行：没找到「周一…周日」`);
		      return;
		    }
		    const clock = parseClockRange(line, periods);
		    if (!clock) {
		      errors.push(`第 ${idx + 1} 行：没找到时间（08:00-09:40 或 第1-2节）`);
		      return;
		    }
		    let rest = line;
		    rest = rest.replace(/^(?:周|星期|礼拜)\s*([一二三四五六日天]|[1-7])/, " ");
		    rest = rest.replace(/^(mon|tues|tue|wed|thurs|thur|thu|fri|sat|sun)/i, " ");
		    rest = rest.replace(/\d{1,2}\s*[:：]\s*\d{2}\s*(?:-|~|–|—|至|到)\s*\d{1,2}\s*[:：]\s*\d{2}/, " ");
		    rest = rest.replace(/第\s*\d{1,2}\s*(?:-|~|–|—|至|到)\s*\d{1,2}\s*节/, " ");
		    rest = rest.replace(/第\s*\d{1,2}\s*节/, " ");
		    rest = rest.replace(/第?\s*\d{1,2}\s*(?:-|~|–|—|至|到)\s*\d{1,2}\s*周\s*(?:[（(]?\s*[单双]\s*周?\s*[)）]?)?/, " ");
		    rest = rest.replace(/第?\s*\d{1,2}\s*周/, " ");
		    rest = rest.replace(/[（(]?\s*[单双]\s*周\s*[)）]?/g, " ");
		    const books = parseBooks(rest);
		    rest = rest.replace(/(?:教材|书籍|带书|课本)\s*[:：]?\s*.+$/, " ");
		    let teacher = "";
		    const tm = rest.match(/(?:教师|老师|任课)\s*[:：]?\s*([^\s|,，]+)/);
		    if (tm) {
		      teacher = tm[1];
		      rest = rest.replace(tm[0], " ");
		    }
		    let room = "";
		    const rm = rest.match(/(?:教室|地点|上课地点)\s*[:：]?\s*([^\s|,，]+)/);
		    if (rm) {
		      room = rm[1];
		      rest = rest.replace(rm[0], " ");
		    }
		    const segs = rest.split(/\s{2,}|\t|\|/).map((x) => x.trim()).filter(Boolean);
		    let parts = segs;
		    if (parts.length < 2) parts = rest.split(/\s+/).map((x) => x.trim()).filter(Boolean);
		    const name2 = parts[0] || "";
		    if (!name2) {
		      errors.push(`第 ${idx + 1} 行：没找到课程名`);
		      return;
		    }
		    if (!room && parts[1]) room = parts[1];
		    if (!teacher && parts[2]) teacher = parts[2];
		    courses.push(makeCourse({
		      name: name2,
		      teacher,
		      room,
		      weekday,
		      sh: clock.sh,
		      sm: clock.sm,
		      eh: clock.eh,
		      em: clock.em,
		      books,
		      weeks: parseWeeks(line)
		    }));
		  });
		  return { courses: dedupeCourses(courses), errors };
		}
		function unfoldIcs(src) {
		  const out = [];
		  String(src || "").replace(/\r\n/g, "\n").split("\n").forEach((line) => {
		    if (/^[ \t]/.test(line) && out.length) out[out.length - 1] += line.slice(1);
		    else out.push(line);
		  });
		  return out;
		}
		function icsDate(value) {
		  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?/.exec(String(value || "").trim());
		  if (!m) return null;
		  return {
		    date: `${m[1]}-${m[2]}-${m[3]}`,
		    hour: m[4] ? Number(m[4]) : 8,
		    minute: m[5] ? Number(m[5]) : 0
		  };
		}
		function parseRRule(value) {
		  const out = {};
		  String(value || "").split(";").forEach((pair) => {
		    const i = pair.indexOf("=");
		    if (i > 0) out[pair.slice(0, i).toUpperCase()] = pair.slice(i + 1);
		  });
		  return out;
		}
		function parseIcs(text, options = {}) {
		  const courses = [];
		  const errors = [];
		  const lines = unfoldIcs(text);
		  const events = [];
		  let cur = null;
		  for (const line of lines) {
		    if (line === "BEGIN:VEVENT") cur = {};
		    else if (line === "END:VEVENT") {
		      if (cur) events.push(cur);
		      cur = null;
		    } else if (cur) {
		      const i = line.indexOf(":");
		      if (i < 0) continue;
		      const head = line.slice(0, i);
		      cur[head.split(";")[0].toUpperCase()] = { head, value: line.slice(i + 1) };
		    }
		  }
		  if (!events.length) {
		    errors.push("没有找到 VEVENT，确认粘贴的是 .ics 内容");
		    return { courses, errors };
		  }
		  const weekdaysEn = { MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6, SU: 7 };
		  for (const ev of events) {
		    const name2 = (ev.SUMMARY && ev.SUMMARY.value || "").trim();
		    if (!name2) {
		      errors.push("有一条日程没有标题，已跳过");
		      continue;
		    }
		    const start = icsDate(ev.DTSTART && ev.DTSTART.value);
		    if (!start) {
		      errors.push(`「${name2}」没有可用的开始时间，已跳过`);
		      continue;
		    }
		    const end = icsDate(ev.DTEND && ev.DTEND.value) || start;
		    const location = (ev.LOCATION && ev.LOCATION.value || "").trim();
		    const desc = String(ev.DESCRIPTION && ev.DESCRIPTION.value || "").replace(/\\n/g, "\n");
		    let teacher = "";
		    const tm = desc.match(/(?:教师|老师)\s*[:：]\s*([^\n;]+)/);
		    if (tm) teacher = tm[1].trim();
		    const books = parseBooks(desc);
		    const rrule = ev.RRULE ? parseRRule(ev.RRULE.value) : null;
		    let weekdays = [];
		    if (rrule && rrule.BYDAY) {
		      weekdays = rrule.BYDAY.split(",").map((x) => weekdaysEn[x.trim().slice(-2).toUpperCase()]).filter(Boolean);
		    }
		    if (!weekdays.length) {
		      const d = parseDate(start.date);
		      weekdays = [d ? d.getDay() || 7 : 1];
		    }
		    let weeks = { start: 1, end: 20, parity: "all" };
		    if (rrule && options.termStart) {
		      if (rrule.UNTIL) {
		        const until = icsDate(rrule.UNTIL);
		        if (until) {
		          const endWeek = weekOf(until.date, options.termStart);
		          if (endWeek > 0) weeks = { start: 1, end: endWeek, parity: "all" };
		        }
		      } else if (rrule.COUNT) {
		        const firstWeek = weekOf(start.date, options.termStart);
		        const count = Number(rrule.COUNT);
		        if (firstWeek > 0 && count > 0) {
		          weeks = { start: firstWeek, end: firstWeek + Math.ceil(count / weekdays.length) - 1, parity: "all" };
		        }
		      }
		    }
		    for (const weekday of weekdays) {
		      courses.push(makeCourse({
		        name: name2,
		        teacher,
		        room: location,
		        weekday,
		        sh: start.hour,
		        sm: start.minute,
		        eh: end.hour,
		        em: end.minute,
		        books,
		        weeks,
		        once: rrule ? void 0 : start.date
		      }));
		    }
		  }
		  return { courses: dedupeCourses(courses), errors };
		}
		function parseTimetableAny(text, options = {}) {
		  const raw = String(text || "");
		  if (/BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(raw)) return { ...parseIcs(raw, options), format: "ics" };
		  const trimmed = raw.trim();
		  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
		    try {
		      const json = JSON.parse(trimmed);
		      const list = Array.isArray(json) ? json : json.courses || [];
		      if (Array.isArray(list)) {
		        const courses = list.map((c) => makeCourse({
		          name: c.name || c.title,
		          teacher: c.teacher,
		          room: c.room || c.location,
		          weekday: Number(c.weekday) || 1,
		          sh: c.sh != null ? Number(c.sh) : 8,
		          sm: c.sm != null ? Number(c.sm) : 0,
		          eh: c.eh != null ? Number(c.eh) : 9,
		          em: c.em != null ? Number(c.em) : 40,
		          weeks: c.weeks,
		          books: c.books
		        })).filter((c) => c.name);
		        return { courses: dedupeCourses(courses), errors: [], format: "json" };
		      }
		    } catch {
		    }
		  }
		  return { ...parseTimetableText(raw, options), format: "text" };
		}
		function dedupeCourses(courses) {
		  const seen = /* @__PURE__ */ new Map();
		  for (const c of courses) {
		    if (!c || !c.name) continue;
		    const key = `${c.name}|${c.weekday}|${c.start}|${c.room || ""}`;
		    if (!seen.has(key)) seen.set(key, c);
		  }
		  return Array.from(seen.values());
		}
		var WMO = {
		  0: "晴",
		  1: "晴间多云",
		  2: "多云",
		  3: "阴",
		  45: "雾",
		  48: "雾凇",
		  51: "小毛毛雨",
		  53: "毛毛雨",
		  55: "大毛毛雨",
		  56: "冻毛毛雨",
		  57: "强冻毛毛雨",
		  61: "小雨",
		  63: "中雨",
		  65: "大雨",
		  66: "冻雨",
		  67: "强冻雨",
		  71: "小雪",
		  73: "中雪",
		  75: "大雪",
		  77: "米雪",
		  80: "阵雨",
		  81: "强阵雨",
		  82: "暴雨",
		  85: "阵雪",
		  86: "强阵雪",
		  95: "雷阵雨",
		  96: "雷阵雨伴冰雹",
		  99: "强雷暴伴冰雹"
		};
		function wmoText(code) {
		  return WMO[Number(code)] || "未知天气";
		}
		function wmoIcon(code) {
		  const c = Number(code);
		  if (c === 0 || c === 1) return "☀️";
		  if (c === 2) return "⛅";
		  if (c === 3) return "☁️";
		  if (c === 45 || c === 48) return "🌫️";
		  if (c >= 51 && c <= 67) return "🌦️";
		  if (c >= 71 && c <= 77) return "❄️";
		  if (c >= 80 && c <= 82) return "🌧️";
		  if (c >= 85 && c <= 86) return "🌨️";
		  if (c >= 95) return "⛈️";
		  return "🌡️";
		}
		function weatherTip({ code, tmin, tmax, tHour, pop }) {
		  const tips = [];
		  if (Number(pop) >= 50) tips.push("带伞");
		  const c = Number(code);
		  if (c >= 71 && c <= 77 || c === 85 || c === 86) tips.push("注意防滑");
		  if (Number(tmin) <= 0) tips.push("路面可能结冰");
		  if (Number(tmin) <= 5) tips.push("穿厚外套");
		  else if (Number(tmax) >= 30) tips.push("防晒多带水");
		  else if (Number(tmax) >= 24) tips.push("短袖即可");
		  if (Number(tHour) <= 5) tips.push("早晨偏冷");
		  return tips.join("，");
		}
		function weatherAtHour(day, hour) {
		  if (!day) return null;
		  const points = Array.isArray(day.hourly) ? day.hourly : [];
		  let point = null;
		  for (const p of points) {
		    if (Number(p.h) <= hour) point = p;
		    else break;
		  }
		  const tHour = point && Number.isFinite(Number(point.t)) ? Math.round(Number(point.t)) : null;
		  const code = point && Number.isFinite(Number(point.code)) ? Number(point.code) : day.code;
		  const pop = point && Number.isFinite(Number(point.pop)) ? Number(point.pop) : day.pop;
		  return {
		    text: wmoText(code),
		    icon: wmoIcon(code),
		    tmin: Math.round(Number(day.tmin)),
		    tmax: Math.round(Number(day.tmax)),
		    tHour,
		    pop: Number.isFinite(Number(pop)) ? Math.round(Number(pop)) : null,
		    code: Number(code),
		    tip: weatherTip({ code, tmin: day.tmin, tmax: day.tmax, tHour, pop })
		  };
		}
		function weatherLine(w) {
		  if (!w) return "";
		  const temp = w.tHour != null ? `${w.tmin}~${w.tmax}℃（上课时 ${w.tHour}℃）` : `${w.tmin}~${w.tmax}℃`;
		  const pop = w.pop != null ? `，降水 ${w.pop}%` : "";
		  const tip = w.tip ? `，${w.tip}` : "";
		  return `${w.text} ${temp}${pop}${tip}`;
		}
		function buildClassDetail(course, weather) {
		  const lines = [];
		  if (course.teacher) lines.push(`教师：${course.teacher}`);
		  if (Array.isArray(course.books) && course.books.length) lines.push(`带书：${course.books.join("、")}`);
		  else lines.push("带书：未指定");
		  if (weather) lines.push(`天气：${weatherLine(weather)}`);
		  else lines.push("天气：暂无预报（开课前 3 天可查）");
		  return lines.join("\n");
		}
		function courseOccursOn(course, dateStr, termStart) {
		  if (!course) return false;
		  if (course.once) return course.once === dateStr;
		  const d = parseDate(dateStr);
		  if (!d) return false;
		  if ((d.getDay() || 7) !== Number(course.weekday)) return false;
		  const week = weekOf(dateStr, termStart);
		  if (week <= 0) return false;
		  const w = course.weeks || { start: 1, end: 20, parity: "all" };
		  if (week < w.start || week > w.end) return false;
		  if (w.parity === "odd" && week % 2 === 0) return false;
		  if (w.parity === "even" && week % 2 === 1) return false;
		  return true;
		}
		function buildClassMarkers(options) {
		  const {
		    courses = [],
		    termStart = "",
		    fromDate = "",
		    days = 14,
		    weather = null,
		    fallback = null,
		    now = null
		  } = options;
		  const out = [];
		  for (let i = 0; i < days; i++) {
		    const date = addDays(fromDate, i);
		    if (!date) continue;
		    for (const course of courses) {
		      if (!courseOccursOn(course, date, termStart)) continue;
		      const y = Number(date.slice(0, 4));
		      const mo = Number(date.slice(5, 7));
		      const da = Number(date.slice(8, 10));
		      const startAt = new Date(y, mo - 1, da, Number(course.sh), Number(course.sm), 0);
		      const endAt = new Date(y, mo - 1, da, Number(course.eh), Number(course.em), 0);
		      if (now && endAt.getTime() < now) continue;
		      const lng = Number.isFinite(Number(course.lng)) ? Number(course.lng) : fallback ? fallback.lng : null;
		      const lat = Number.isFinite(Number(course.lat)) ? Number(course.lat) : fallback ? fallback.lat : null;
		      if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
		      const day = weather ? weather[date] : null;
		      const w = day ? weatherAtHour(day, Number(course.sh)) : null;
		      out.push({
		        id: `cls-${course.id}-${date}`,
		        kind: "trip",
		        name: course.name,
		        address: course.room || (course.placeName || ""),
		        lng,
		        lat,
		        time: { hour: Number(course.sh), minute: Number(course.sm), date },
		        endTime: { hour: Number(course.eh), minute: Number(course.em) },
		        detail: buildClassDetail(course, w),
		        books: Array.isArray(course.books) ? course.books.slice() : [],
		        weather: w,
		        courseId: course.id,
		        source: "timetable",
		        week: weekOf(date, termStart),
		        done: false,
		        notify: true,
		        notifiedKey: "",
		        createdAt: startAt.getTime()
		      });
		    }
		  }
		  const key = (m) => `${m.time.date} ${pad2(m.time.hour)}:${pad2(m.time.minute)} ${m.name}`;
		  return out.sort((a, b) => key(a).localeCompare(key(b)));
		}
		function remindSummary(mk) {
		  const parts = [];
		  if (mk.address) parts.push(mk.address);
		  if (Array.isArray(mk.books) && mk.books.length) parts.push(`带书 ${mk.books.join("、")}`);
		  if (mk.weather && mk.weather.text) parts.push(`${mk.weather.text} ${mk.weather.tmin}~${mk.weather.tmax}℃`);
		  if (!parts.length && mk.detail) parts.push(String(mk.detail).replace(/\n+/g, " · "));
		  return parts.join(" · ");
		}

		// src/timetable-view.jsx
		var import_jsx_runtime = require("react/jsx-runtime");
		var TIMETABLE_API = "/campus-map/api/timetable";
		var WEATHER_API = "/campus-map/api/weather";
		var SAMPLE = `# 每行一节课，字段用空格隔开即可
		# 格式：周几 时间 课程名 教室 教师 周次 教材：xxx
		周一 08:00-09:40 高等数学 博文馆302 张老师 1-16周 教材：高等数学（上册）、习题册
		周一 10:00-11:40 大学英语 博学楼B201 李老师 1-16周
		周二 第3-4节 工程力学 机电楼401 王老师 3-8周 教材：工程力学
		周三 14:00-15:40 智能制造导论 实验楼105 单周
		周四 19:00-20:40 马克思主义基本原理 教学楼C103 1-8周（双）
		`;
		function todayISO() {
		  return fmtDate(/* @__PURE__ */ new Date());
		}
		function blankCourse() {
		  return {
		    id: `crs-${Date.now().toString(36)}`,
		    name: "",
		    teacher: "",
		    room: "",
		    place: "",
		    weekday: 1,
		    sh: 8,
		    sm: 0,
		    eh: 9,
		    em: 40,
		    start: "08:00",
		    end: "09:40",
		    weeks: { start: 1, end: 20, parity: "all" },
		    books: [],
		    lng: null,
		    lat: null,
		    placeName: ""
		  };
		}
		function TimetableView({ t, campus, onGenerate, onToast }) {
		  const [data, setData] = (0, import_react.useState)(null);
		  const [loading, setLoading] = (0, import_react.useState)(true);
		  const [busy, setBusy] = (0, import_react.useState)("");
		  const [importOpen, setImportOpen] = (0, import_react.useState)(false);
		  const [importText, setImportText] = (0, import_react.useState)("");
		  const [parseInfo, setParseInfo] = (0, import_react.useState)(null);
		  const [editingId, setEditingId] = (0, import_react.useState)("");
		  const [editDraft, setEditDraft] = (0, import_react.useState)(null);
		  const saveTimer = (0, import_react.useRef)(null);
		  const [saveState, setSaveState] = (0, import_react.useState)("idle");
		  const toast = (0, import_react.useCallback)((m) => {
		    if (onToast) onToast(m);
		  }, [onToast]);
		  (0, import_react.useEffect)(() => {
		    let alive = true;
		    fetch(TIMETABLE_API).then((r) => r.json()).then((d) => {
		      if (!alive) return;
		      const base = {
		        version: 1,
		        termStart: "",
		        termName: "",
		        courses: [],
		        days: 14,
		        updatedAt: 0,
		        ...d && typeof d === "object" ? d : {}
		      };
		      if (!Array.isArray(base.courses)) base.courses = [];
		      if (!base.termStart) base.termStart = mondayOf(todayISO());
		      setData(base);
		    }).catch(() => {
		      if (!alive) return;
		      setData({ version: 1, termStart: mondayOf(todayISO()), termName: "", courses: [], days: 14, updatedAt: 0 });
		    }).finally(() => {
		      if (alive) setLoading(false);
		    });
		    return () => {
		      alive = false;
		    };
		  }, []);
		  const persist = (0, import_react.useCallback)((next) => {
		    setData(next);
		    setSaveState("pending");
		    if (saveTimer.current) window.clearTimeout(saveTimer.current);
		    saveTimer.current = window.setTimeout(async () => {
		      try {
		        await fetch(TIMETABLE_API, {
		          method: "POST",
		          headers: { "content-type": "application/json" },
		          body: JSON.stringify({ ...next, updatedAt: Date.now() })
		        });
		        setSaveState("saved");
		        window.setTimeout(() => setSaveState("idle"), 1600);
		      } catch {
		        setSaveState("error");
		      }
		    }, 260);
		  }, []);
		  (0, import_react.useEffect)(() => () => {
		    if (saveTimer.current) window.clearTimeout(saveTimer.current);
		  }, []);
		  const readFile = (0, import_react.useCallback)((file) => {
		    if (!file) return;
		    if (file.size > 2 * 1024 * 1024) {
		      toast(t("ttFileTooBig"));
		      return;
		    }
		    const reader = new FileReader();
		    reader.onload = () => {
		      setImportText(String(reader.result || ""));
		      setParseInfo(null);
		      toast(t("ttFileLoaded")(file.name));
		    };
		    reader.onerror = () => toast(t("ttFileFailed"));
		    reader.readAsText(file, "utf-8");
		  }, [toast, t]);
		  const handleFile = (0, import_react.useCallback)((e) => {
		    const file = e.target && e.target.files && e.target.files[0];
		    readFile(file);
		    if (e.target) e.target.value = "";
		  }, [readFile]);
		  const handleDrop = (0, import_react.useCallback)((e) => {
		    e.preventDefault();
		    if (e.currentTarget) e.currentTarget.dataset.hot = "0";
		    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
		    readFile(file);
		  }, [readFile]);
		  const doParse = (0, import_react.useCallback)(() => {
		    const termStart = data.termStart || mondayOf(todayISO());
		    const r = parseTimetableAny(importText, { termStart });
		    setParseInfo({ ...r, termStart });
		  }, [importText, data]);
		  const applyImport = (0, import_react.useCallback)(() => {
		    if (!parseInfo || !parseInfo.courses.length) return;
		    const existing = new Map(data.courses.map((c) => [c.id, c]));
		    const merged = data.courses.slice();
		    let overwritten = 0;
		    for (const c of parseInfo.courses) {
		      const old = existing.get(c.id);
		      if (old) {
		        Object.assign(old, { ...c, books: c.books && c.books.length ? c.books : old.books });
		        overwritten += 1;
		      } else merged.push(c);
		    }
		    persist({ ...data, courses: merged });
		    setImportOpen(false);
		    setImportText("");
		    const n = parseInfo.courses.length;
		    setParseInfo(null);
		    toast(overwritten > 0 ? t("ttImportedMixed")(n - overwritten, overwritten) : t("ttImported")(n));
		  }, [parseInfo, data, persist, toast, t]);
		  const startEdit = (0, import_react.useCallback)((course) => {
		    setEditingId(course.id);
		    setEditDraft({
		      ...course,
		      booksText: (course.books || []).join("、"),
		      startText: fmtClock(course.sh, course.sm),
		      endText: fmtClock(course.eh, course.em)
		    });
		  }, []);
		  const cancelEdit = (0, import_react.useCallback)(() => {
		    setEditingId("");
		    setEditDraft(null);
		  }, []);
		  const saveEdit = (0, import_react.useCallback)(() => {
		    if (!editDraft) return;
		    const name2 = String(editDraft.name || "").trim();
		    if (!name2) {
		      toast(t("ttNeedName"));
		      return;
		    }
		    const pick = (text, dh, dm) => {
		      const m = /^(\d{1,2})\s*[:：]\s*(\d{1,2})$/.exec(String(text || "").trim());
		      if (!m) return { h: dh, m: dm };
		      const h = Number(m[1]);
		      const mi = Number(m[2]);
		      return h < 24 && mi < 60 ? { h, m: mi } : { h: dh, m: dm };
		    };
		    const st = pick(editDraft.startText, editDraft.sh, editDraft.sm);
		    const et = pick(editDraft.endText, editDraft.eh, editDraft.em);
		    const books = String(editDraft.booksText || "").split(/[、,，;；/|]+/).map((x) => x.trim()).filter(Boolean);
		    const course = {
		      ...editDraft,
		      name: name2,
		      sh: st.h,
		      sm: st.m,
		      eh: et.h,
		      em: et.m,
		      start: fmtClock(st.h, st.m),
		      end: fmtClock(et.h, et.m),
		      books,
		      weeks: editDraft.weeks || { start: 1, end: 20, parity: "all" }
		    };
		    delete course.booksText;
		    delete course.startText;
		    delete course.endText;
		    const idx = data.courses.findIndex((c) => c.id === course.id);
		    const next = data.courses.slice();
		    if (idx >= 0) next[idx] = course;
		    else next.push(course);
		    persist({ ...data, courses: next });
		    cancelEdit();
		  }, [editDraft, data, persist, cancelEdit, toast, t]);
		  const removeCourse = (0, import_react.useCallback)((id) => {
		    if (!window.confirm(t("ttConfirmRemove"))) return;
		    persist({ ...data, courses: data.courses.filter((c) => c.id !== id) });
		  }, [data, persist, t]);
		  const addCourse = (0, import_react.useCallback)(() => {
		    const c = blankCourse();
		    persist({ ...data, courses: [...data.courses, c] });
		    startEdit(c);
		  }, [data, persist, startEdit]);
		  const generate = (0, import_react.useCallback)(async () => {
		    if (!data || !data.courses.length) {
		      toast(t("ttNoCourse"));
		      return;
		    }
		    if (!data.termStart) {
		      toast(t("ttNeedTerm"));
		      return;
		    }
		    setBusy(t("ttGenerating"));
		    const days = Math.max(1, Math.min(60, Number(data.days) || 14));
		    const resolved = data.courses.map((c) => {
		      const p = matchPlace(c.place || c.room || "");
		      return p ? { ...c, lng: p.lng, lat: p.lat, placeName: p.name } : c;
		    });
		    const center = campus ? { lng: campus.center[0], lat: campus.center[1] } : null;
		    let weather = null;
		    if (center) {
		      try {
		        const url = `${WEATHER_API}?lat=${center.lat}&lng=${center.lng}&days=${Math.min(7, days)}`;
		        const d = await (await fetch(url)).json();
		        if (d && d.ok && d.days) weather = d.days;
		      } catch {
		        weather = null;
		      }
		    }
		    const list = buildClassMarkers({
		      courses: resolved,
		      termStart: data.termStart,
		      fromDate: todayISO(),
		      days,
		      weather,
		      fallback: center,
		      now: Date.now() - 60 * 1e3
		    });
		    if (!list.length) {
		      setBusy("");
		      toast(t("ttNoResult"));
		      return;
		    }
		    try {
		      const res = await onGenerate(list);
		      setBusy("");
		      const added = res && Number.isFinite(res.added) ? res.added : list.length;
		      const total = res && Number.isFinite(res.total) ? res.total : list.length;
		      if (added === 0) toast(t("ttNoChange")(total));
		      else if (weather) toast(t("ttGeneratedWx")(added, total));
		      else toast(t("ttGenerated")(added, total));
		    } catch {
		      setBusy("");
		      toast(t("ttGenerateFailed"));
		    }
		  }, [data, campus, onGenerate, toast, t]);
		  const sorted = (0, import_react.useMemo)(() => {
		    if (!data) return [];
		    return data.courses.slice().sort((a, b) => a.weekday - b.weekday || a.sh - b.sh || a.sm - b.sm);
		  }, [data]);
		  if (loading || !data) {
		    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-tt", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-empty", children: t("ttLoading") }) });
		  }
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt", children: [
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-head", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-term", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "dcm-tt-label", children: t("ttTermStart") }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		          "input",
		          {
		            className: "dcm-edit-input dcm-tt-date",
		            type: "date",
		            value: data.termStart || "",
		            onChange: (e) => persist({ ...data, termStart: e.target.value })
		          }
		        )
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-term", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "dcm-tt-label", children: t("ttDays") }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		          "input",
		          {
		            className: "dcm-edit-input dcm-tt-num",
		            type: "number",
		            min: "1",
		            max: "60",
		            value: data.days || 14,
		            onChange: (e) => persist({ ...data, days: Math.max(1, Math.min(60, Number(e.target.value) || 14)) })
		          }
		        )
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-actions", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-tt-save", "data-state": saveState, children: saveState === "pending" ? t("ttSaving") : saveState === "saved" ? t("ttSaved") : saveState === "error" ? t("ttSaveFailed") : "" }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", type: "button", onClick: () => {
		          setImportOpen(true);
		          setParseInfo(null);
		        }, children: t("ttImport") }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn dcm-btn-primary", type: "button", onClick: generate, disabled: !!busy, children: busy || t("ttGenerate") })
		      ] })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-tt-hint", children: t("ttHint") }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-list", children: [
		      sorted.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-empty", children: t("ttEmpty") }),
		      sorted.map((c) => {
		        const editing = editingId === c.id && editDraft;
		        if (editing) {
		          return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-card dcm-tt-card", "data-kind": "trip", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-form", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		              "input",
		              {
		                className: "dcm-edit-input",
		                value: editDraft.name,
		                placeholder: t("ttCourseName"),
		                onChange: (e) => setEditDraft({ ...editDraft, name: e.target.value })
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-form-row", children: [
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "select",
		                {
		                  className: "dcm-select dcm-tt-sel",
		                  value: editDraft.weekday,
		                  onChange: (e) => setEditDraft({ ...editDraft, weekday: Number(e.target.value) }),
		                  children: [1, 2, 3, 4, 5, 6, 7].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: d, children: WEEKDAY_NAMES[d] }, d))
		                }
		              ),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "input",
		                {
		                  className: "dcm-edit-input dcm-tt-clock",
		                  value: editDraft.startText,
		                  placeholder: "08:00",
		                  onChange: (e) => setEditDraft({ ...editDraft, startText: e.target.value })
		                }
		              ),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-tt-dash", children: "-" }),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "input",
		                {
		                  className: "dcm-edit-input dcm-tt-clock",
		                  value: editDraft.endText,
		                  placeholder: "09:40",
		                  onChange: (e) => setEditDraft({ ...editDraft, endText: e.target.value })
		                }
		              )
		            ] }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-form-row", children: [
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "input",
		                {
		                  className: "dcm-edit-input",
		                  value: editDraft.room,
		                  placeholder: t("ttRoom"),
		                  onChange: (e) => setEditDraft({ ...editDraft, room: e.target.value })
		                }
		              ),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "input",
		                {
		                  className: "dcm-edit-input",
		                  value: editDraft.teacher,
		                  placeholder: t("ttTeacher"),
		                  onChange: (e) => setEditDraft({ ...editDraft, teacher: e.target.value })
		                }
		              )
		            ] }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-form-row", children: [
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "input",
		                {
		                  className: "dcm-edit-input dcm-tt-num",
		                  type: "number",
		                  min: "1",
		                  max: "30",
		                  value: editDraft.weeks.start,
		                  onChange: (e) => setEditDraft({ ...editDraft, weeks: { ...editDraft.weeks, start: Number(e.target.value) || 1 } })
		                }
		              ),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-tt-dash", children: "-" }),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "input",
		                {
		                  className: "dcm-edit-input dcm-tt-num",
		                  type: "number",
		                  min: "1",
		                  max: "30",
		                  value: editDraft.weeks.end,
		                  onChange: (e) => setEditDraft({ ...editDraft, weeks: { ...editDraft.weeks, end: Number(e.target.value) || 1 } })
		                }
		              ),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
		                "select",
		                {
		                  className: "dcm-select dcm-tt-sel",
		                  value: editDraft.weeks.parity || "all",
		                  onChange: (e) => setEditDraft({ ...editDraft, weeks: { ...editDraft.weeks, parity: e.target.value } }),
		                  children: [
		                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "all", children: t("ttParityAll") }),
		                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "odd", children: t("ttParityOdd") }),
		                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "even", children: t("ttParityEven") })
		                  ]
		                }
		              )
		            ] }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		              "input",
		              {
		                className: "dcm-edit-input",
		                value: editDraft.booksText,
		                placeholder: t("ttBooksPh"),
		                onChange: (e) => setEditDraft({ ...editDraft, booksText: e.target.value })
		              }
		            ),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-actions", children: [
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", type: "button", onClick: saveEdit, children: t("save") }),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", type: "button", onClick: cancelEdit, children: t("cancel") })
		            ] })
		          ] }) }, c.id);
		        }
		        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card dcm-tt-card", "data-kind": "trip", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-top", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-card-icon", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-tt-dow", children: WEEKDAY_NAMES[c.weekday] }) }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-card-name", title: c.name, children: c.name }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dcm-badge", "data-kind": "trip", children: [
		              fmtClock(c.sh, c.sm),
		              "-",
		              fmtClock(c.eh, c.em)
		            ] })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-meta", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-meta-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
		              c.room || t("ttNoRoom"),
		              c.teacher ? ` · ${c.teacher}` : ""
		            ] }) }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-meta-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: weekLabel(c.weeks) }) }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-meta-row", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
		              t("ttBooks"),
		              "：",
		              c.books && c.books.length ? c.books.join("、") : t("ttNoBooks")
		            ] }) })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-actions", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", type: "button", onClick: () => startEdit(c), children: t("edit") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip dcm-chip-danger", type: "button", onClick: () => removeCourse(c.id), children: t("delete") })
		          ] })
		        ] }, c.id);
		      })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tt-foot", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "dcm-btn", type: "button", onClick: addCourse, children: [
		        "+ ",
		        t("ttAddCourse")
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-tt-count", children: t("ttCount")(sorted.length) })
		    ] }),
		    importOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-modal-mask", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-modal", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-modal-head", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("ttImportTitle") }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-collapse-btn", type: "button", onClick: () => setImportOpen(false), children: "✕" })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-modal-body", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-modal-tip", children: t("ttImportTip") }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
		          "label",
		          {
		            className: "dcm-dropzone",
		            onDragOver: (e) => {
		              e.preventDefault();
		              e.currentTarget.dataset.hot = "1";
		            },
		            onDragLeave: (e) => {
		              e.currentTarget.dataset.hot = "0";
		            },
		            onDrop: handleDrop,
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		                "input",
		                {
		                  type: "file",
		                  accept: ".ics,.txt,.json,text/calendar,text/plain,application/json",
		                  style: { display: "none" },
		                  onChange: handleFile
		                }
		              ),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-dropzone-text", children: t("ttDropFile") })
		            ]
		          }
		        ),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
		          "textarea",
		          {
		            className: "dcm-textarea",
		            value: importText,
		            spellCheck: false,
		            placeholder: SAMPLE,
		            onChange: (e) => {
		              setImportText(e.target.value);
		              setParseInfo(null);
		            }
		          }
		        ),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-modal-actions", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", type: "button", onClick: () => setImportText(SAMPLE), children: t("ttFillSample") }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", type: "button", onClick: () => setImportOpen(false), children: t("cancel") }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn dcm-btn-primary", type: "button", onClick: doParse, disabled: !importText.trim(), children: t("ttParse") })
		        ] }),
		        parseInfo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-parse", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-parse-sum", children: t("ttParsed")(parseInfo.courses.length, parseInfo.format || "text") }),
		          parseInfo.errors && parseInfo.errors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-parse-err", children: [
		            parseInfo.errors.slice(0, 8).map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: e }, i)),
		            parseInfo.errors.length > 8 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		              "… ",
		              t("ttMoreErrors")(parseInfo.errors.length - 8)
		            ] })
		          ] }),
		          parseInfo.courses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-parse-list", children: parseInfo.courses.slice(0, 30).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-parse-item", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-parse-dow", children: WEEKDAY_NAMES[c.weekday] }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-parse-name", children: c.name }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dcm-parse-meta", children: [
		              c.start,
		              "-",
		              c.end
		            ] }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-parse-meta", children: weekLabel(c.weeks) }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-parse-meta", children: c.room }),
		            c.books.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dcm-parse-book", children: [
		              "📚 ",
		              c.books.join("、")
		            ] })
		          ] }, c.id)) }),
		          parseInfo.courses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-modal-actions", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn dcm-btn-primary", type: "button", onClick: applyImport, children: t("ttApply")(parseInfo.courses.length) }) })
		        ] })
		      ] })
		    ] }) })
		  ] });
		}

		// src/client.jsx
		var import_jsx_runtime2 = require("react/jsx-runtime");
		var name = "dsh-campus-map";
		var inject = ["slots", "locale", "uiWorkspace"];
		var PANEL_ID = "campus-map";
		var NS = "campusMap";
		var AMAP_PLUGINS = "AMap.PlaceSearch,AMap.Driving,AMap.Walking,AMap.Riding";
		var CONFIG_HINT = '未配置高德 Key：请在 ~/.dsh/storages/campus-map/amap.json 填入 { "key": "...", "security": "..." }，或设置环境变量 AMAP_JS_KEY / AMAP_SECURITY_JS_CODE 后重启 DSH';
		var MARKER_API = "/campus-map/api/markers";
		var AMAP_API = "/campus-map/api/amap";
		var SETTINGS_API = "/campus-map/api/settings";
		var REMIND_ADVANCE_MIN = 10;
		var DEFAULT_CENTER = [121.120547, 37.652747];
		var DEFAULT_ZOOM = 16;
		var STYLE_DARK = "amap://styles/dark";
		var STYLE_LIGHT = "amap://styles/whitesmoke";
		var T = {
		  zh: {
		    panel: "校园地图",
		    title: "校园地图",
		    subtitle: "搜索 · 2D/3D · 标记 · 路线",
		    searchPlaceholder: "搜索地点，如「博学楼 早上八点上课」",
		    searchBtn: "搜索",
		    locate: "回到校园",
		    mode2d: "2D",
		    mode3d: "3D",
		    addTodo: "待办",
		    addTrip: "行程",
		    markers: "标记",
		    todoTab: "待办",
		    tripTab: "行程",
		    all: "全部",
		    emptyMarkers: "还没有标记。搜索地点后点「待办 / 行程」即可记录。",
		    delete: "删除",
		    done: "完成",
		    undo: "还原",
		    loading: "地图加载中",
		    mapError: "地图加载失败",
		    noResult: "未找到相关地点",
		    searchFailed: "操作失败",
		    timeLabel: "时间",
		    placeLabel: "定位",
		    addSuccess: "已标记",
		    confirmDelete: "删除这条标记？",
		    parsing: "解析中",
		    collapse: "收起标记栏",
		    expand: "展开标记栏",
		    setHome: "设为初始位置",
		    homeSet: "已设为初始位置",
		    home: "初始位置",
		    campus: "校区",
		    route: "路线",
		    routeTitle: "路线指引",
		    routeClose: "关闭",
		    walk: "步行",
		    drive: "驾车",
		    ride: "骑行",
		    from: "起点",
		    to: "终点",
		    share: "共享到会话",
		    shared: "已发送到会话",
		    notifyOn: "提醒开",
		    notifyOff: "提醒关",
		    edit: "备注",
		    save: "保存",
		    cancel: "取消",
		    detailPh: "备注（可选）",
		    notifyPerm: "提醒权限",
		    notifyPermGranted: "已授权提醒",
		    notifyPermDenied: "提醒被拒绝",
		    remindToast: (name2) => `提醒：${name2}`,
		    sharePrompt: (m) => `【校园地图标记】${m.kind === "todo" ? "待办" : "行程"}：${m.name}${m.time ? `，时间 ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ""}${m.address ? `，地点 ${m.address}` : ""}${m.detail ? `。备注：${String(m.detail).replace(/\n+/g, " · ")}` : ""}`,
		    noRoute: "未找到路线",
		    routeFromHome: "当前位置",
		    zoomIn: "放大",
		    zoomOut: "缩小",
		    resetNorth: "正北",
		    north: "N",
		    legendTodo: "待办",
		    legendTrip: "行程",
		    legendHome: "初始位置",
		    clearSearch: "清空",
		    closeCard: "关闭",
		    noDetail: "未填写备注",
		    mapTab: "地图",
		    ttTab: "课表",
		    ttLoading: "课表加载中…",
		    ttTermStart: "开学日",
		    ttDays: "生成天数",
		    ttHint: "开学日填第 1 周的周一；「生成天数」决定往后展开多少天的上课行程。",
		    ttImport: "导入课表",
		    ttGenerate: "生成行程",
		    ttGenerating: "生成中…",
		    ttSaving: "保存中…",
		    ttSaved: "已保存",
		    ttSaveFailed: "保存失败",
		    ttEmpty: "还没有课程。点「导入课表」粘贴教务系统课表，或手动添加。",
		    ttNoCourse: "课表是空的，先导入课程",
		    ttNeedTerm: "请先填写开学日（第 1 周周一）",
		    ttNoResult: "这段时间没有排到课",
		    ttGenerateFailed: "生成失败，请重试",
		    ttImported: (n) => "已导入 " + n + " 门课",
		    ttImportedMixed: (n, u) => "新增 " + n + " 门，更新 " + u + " 门",
		    ttNoChange: (n) => n + " 条行程已是最新（天气已刷新）",
		    ttImportTitle: "导入课表",
		    ttImportTip: "支持三种格式：① 每行一节课的文本；② .ics 日历内容；③ JSON。粘贴后点「解析预览」确认。",
		    ttFillSample: "填入示例",
		    ttParse: "解析预览",
		    ttAddCourse: "添加课程",
		    ttCourseName: "课程名称",
		    ttRoom: "教室",
		    ttTeacher: "教师",
		    ttBooks: "教材",
		    ttNoBooks: "未指定",
		    ttNoRoom: "未填教室",
		    ttBooksPh: "教材（顿号分隔，如：高等数学、习题册）",
		    ttParityAll: "每周",
		    ttParityOdd: "单周",
		    ttParityEven: "双周",
		    ttNeedName: "课程名不能为空",
		    ttConfirmRemove: "删除这门课？",
		    ttDropFile: "把 .ics / .txt / .json 拖到这里，或点一下选文件",
		    ttFileTooBig: "文件超过 2 MB，请先裁剪",
		    ttFileLoaded: (name2) => "已读入 " + name2,
		    ttFileFailed: "文件读取失败",
		    wxLabel: "天气",
		    bookLabel: "带书",
		    ttGenerated: (a, b) => "已生成 " + a + " 条上课行程（共 " + b + " 条）",
		    ttGeneratedWx: (a, b) => "已生成 " + a + " 条上课行程（共 " + b + " 条），备注含天气",
		    ttParsed: (n, f) => "解析出 " + n + " 门课（格式：" + f + "）",
		    ttApply: (n) => "导入这 " + n + " 门课",
		    ttCount: (n) => "共 " + n + " 门课",
		    ttMoreErrors: (n) => "还有 " + n + " 条问题…"
		  },
		  en: {
		    panel: "Campus Map",
		    title: "Campus Map",
		    subtitle: "Search · 2D/3D · Mark · Route",
		    searchPlaceholder: "Search a place",
		    searchBtn: "Search",
		    locate: "Campus",
		    mode2d: "2D",
		    mode3d: "3D",
		    addTodo: "Todo",
		    addTrip: "Trip",
		    markers: "Markers",
		    todoTab: "Todos",
		    tripTab: "Trips",
		    all: "All",
		    emptyMarkers: "No markers yet. Search a place, then tap Todo / Trip.",
		    delete: "Delete",
		    done: "Done",
		    undo: "Undo",
		    loading: "Loading map",
		    mapError: "Map failed to load",
		    noResult: "No place found",
		    searchFailed: "Failed",
		    timeLabel: "Time",
		    placeLabel: "Locate",
		    addSuccess: "Marked",
		    confirmDelete: "Delete this marker?",
		    parsing: "Parsing",
		    collapse: "Hide panel",
		    expand: "Show panel",
		    setHome: "Set as home",
		    homeSet: "Home set",
		    home: "Home",
		    campus: "Campus",
		    route: "Route",
		    routeTitle: "Route",
		    routeClose: "Close",
		    walk: "Walk",
		    drive: "Drive",
		    ride: "Ride",
		    from: "From",
		    to: "To",
		    share: "Share",
		    shared: "Sent",
		    notifyOn: "Notify on",
		    notifyOff: "Notify off",
		    edit: "Note",
		    save: "Save",
		    cancel: "Cancel",
		    detailPh: "Note (optional)",
		    notifyPerm: "Notify perm",
		    notifyPermGranted: "Granted",
		    notifyPermDenied: "Denied",
		    remindToast: (name2) => `Reminder: ${name2}`,
		    sharePrompt: (m) => `[Campus Map] ${m.kind === "todo" ? "Todo" : "Trip"}: ${m.name}${m.time ? `, ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ""}${m.address ? `, at ${m.address}` : ""}${m.detail ? `. Note: ${String(m.detail).replace(/\n+/g, " · ")}` : ""}`,
		    noRoute: "No route found",
		    routeFromHome: "Current location",
		    zoomIn: "Zoom in",
		    zoomOut: "Zoom out",
		    resetNorth: "North",
		    north: "N",
		    legendTodo: "Todo",
		    legendTrip: "Trip",
		    legendHome: "Home",
		    clearSearch: "Clear",
		    closeCard: "Close",
		    noDetail: "No note",
		    mapTab: "Map",
		    ttTab: "Classes",
		    ttLoading: "Loading timetable…",
		    ttTermStart: "Term start",
		    ttDays: "Days",
		    ttHint: "Term start = Monday of week 1. Days controls how far ahead trips are generated.",
		    ttImport: "Import",
		    ttGenerate: "Generate",
		    ttGenerating: "Generating…",
		    ttSaving: "Saving…",
		    ttSaved: "Saved",
		    ttSaveFailed: "Save failed",
		    ttEmpty: "No classes yet. Import a timetable or add one manually.",
		    ttNoCourse: "Timetable is empty",
		    ttNeedTerm: "Set the term start date first",
		    ttNoResult: "No classes in this range",
		    ttGenerateFailed: "Generation failed",
		    ttImported: (n) => "Imported " + n + " classes",
		    ttImportedMixed: (n, u) => "Added " + n + ", updated " + u + " classes",
		    ttNoChange: (n) => n + " trips are already up to date",
		    ttImportTitle: "Import timetable",
		    ttImportTip: "Paste plain text (one class per line), .ics calendar content, or JSON. Preview before applying.",
		    ttFillSample: "Fill sample",
		    ttParse: "Preview",
		    ttAddCourse: "Add class",
		    ttCourseName: "Class name",
		    ttRoom: "Room",
		    ttTeacher: "Teacher",
		    ttBooks: "Books",
		    ttNoBooks: "not set",
		    ttNoRoom: "no room",
		    ttBooksPh: "Books (comma separated)",
		    ttParityAll: "Every week",
		    ttParityOdd: "Odd weeks",
		    ttParityEven: "Even weeks",
		    ttNeedName: "Class name is required",
		    ttConfirmRemove: "Delete this class?",
		    ttDropFile: "Drop a .ics / .txt / .json here, or click to pick a file",
		    ttFileTooBig: "File is larger than 2 MB",
		    ttFileLoaded: (name2) => "Loaded " + name2,
		    ttFileFailed: "Failed to read the file",
		    wxLabel: "Weather",
		    bookLabel: "Books",
		    ttGenerated: (a, b) => "Created " + a + " class trips (" + b + " total)",
		    ttGeneratedWx: (a, b) => "Created " + a + " class trips (" + b + " total) with weather notes",
		    ttParsed: (n, f) => "Parsed " + n + " classes (" + f + ")",
		    ttApply: (n) => "Import " + n + " classes",
		    ttCount: (n) => n + " classes",
		    ttMoreErrors: (n) => "…and " + n + " more issues"
		  }
		};
		var CSS = `
		.dcm-root{
		  --dcm-accent:#5686fe;--dcm-accent-soft:rgba(86,134,254,.15);--dcm-accent-line:rgba(86,134,254,.42);
		  --dcm-todo:#f5a524;--dcm-todo-soft:rgba(245,165,36,.15);
		  --dcm-trip:#4db0ff;--dcm-trip-soft:rgba(77,176,255,.15);
		  --dcm-glass:rgba(19,22,29,.76);--dcm-glass-2:rgba(26,30,39,.94);
		  --dcm-line:rgba(255,255,255,.08);--dcm-line-strong:rgba(255,255,255,.15);
		  --dcm-text:var(--dsw-alias-label-primary,#e9ecf2);
		  --dcm-text-2:var(--dsw-alias-label-secondary,#b6bdcb);
		  --dcm-text-3:var(--dsw-alias-label-tertiary,#8b93a3);
		  --dcm-card:rgba(255,255,255,.035);--dcm-card-hover:rgba(255,255,255,.07);
		  --dcm-shadow:0 18px 44px rgba(0,0,0,.48);--dcm-shadow-sm:0 6px 18px rgba(0,0,0,.32);
		  --dcm-map-bg:#0b0e15;
		  display:flex;flex-direction:column;height:100%;min-height:0;
		  background:var(--dsw-alias-bg-base,#111318);color:var(--dcm-text);
		  letter-spacing:.01em;
		}
		body:not([data-ds-dark-theme]) .dcm-root{
		  --dcm-glass:rgba(255,255,255,.9);--dcm-glass-2:rgba(255,255,255,.98);
		  --dcm-line:rgba(15,20,32,.08);--dcm-line-strong:rgba(15,20,32,.15);
		  --dcm-card:rgba(15,20,32,.032);--dcm-card-hover:rgba(15,20,32,.06);
		  --dcm-shadow:0 18px 44px rgba(23,35,66,.14);--dcm-shadow-sm:0 6px 18px rgba(23,35,66,.1);
		  --dcm-map-bg:#eef1f6;
		}

		/* ═══ 顶栏 ═══ */
		.dcm-head{display:flex;align-items:center;gap:10px;padding:12px 16px 10px;flex:0 0 auto;flex-wrap:wrap}
		.dcm-brand{display:flex;align-items:center;gap:9px;min-width:0}
		.dcm-brand-mark{width:28px;height:28px;flex:0 0 auto;border-radius:9px;display:grid;place-items:center;
		  color:#fff;background:linear-gradient(145deg,#6b93ff,#3f63e8);
		  box-shadow:0 4px 12px rgba(63,99,232,.34),inset 0 1px 0 rgba(255,255,255,.28)}
		.dcm-brand-text{min-width:0}
		.dcm-title{font-size:14px;font-weight:600;white-space:nowrap;line-height:1.25}
		.dcm-sub{font-size:10.5px;color:var(--dcm-text-3);white-space:nowrap;line-height:1.4;margin-top:1px}
		.dcm-spacer{flex:1;min-width:4px}
		.dcm-select{appearance:none;-webkit-appearance:none;background-color:var(--dcm-card);border:1px solid var(--dcm-line);
		  border-radius:9px;color:inherit;font-size:12px;padding:6px 26px 6px 10px;outline:none;font-family:inherit;cursor:pointer;
		  max-width:160px;line-height:1.5;transition:border-color .16s ease,background-color .16s ease;
		  background-image:url("data:image/svg+xml;charset=utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b93a3' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
		  background-repeat:no-repeat;background-position:right 8px center}
		.dcm-select:hover{background-color:var(--dcm-card-hover);border-color:var(--dcm-line-strong)}
		.dcm-home-chip{display:inline-flex;align-items:center;gap:5px;max-width:150px;font-size:11px;color:var(--dcm-text-3);
		  border:1px dashed var(--dcm-line-strong);border-radius:999px;padding:3px 9px;white-space:nowrap;overflow:hidden}
		.dcm-home-chip span{overflow:hidden;text-overflow:ellipsis}
		.dcm-icon-btn{width:30px;height:30px;flex:0 0 auto;display:grid;place-items:center;cursor:pointer;position:relative;
		  border:1px solid var(--dcm-line);background:var(--dcm-card);color:var(--dcm-text-2);border-radius:9px;
		  transition:background .16s ease,color .16s ease,border-color .16s ease;font-family:inherit;padding:0}
		.dcm-icon-btn:hover{background:var(--dcm-card-hover);color:var(--dcm-text);border-color:var(--dcm-line-strong)}
		.dcm-icon-btn[data-on="1"]{color:var(--dcm-accent);border-color:var(--dcm-accent-line);background:var(--dcm-accent-soft)}
		.dcm-bell i{position:absolute;top:5px;right:6px;width:5px;height:5px;border-radius:50%;background:var(--dcm-todo);
		  box-shadow:0 0 0 2px var(--dsw-alias-bg-base,#111318)}
		body:not([data-ds-dark-theme]) .dcm-bell i{box-shadow:0 0 0 2px #fff}
		.dcm-seg{position:relative;display:flex;flex:0 0 auto;padding:2px;border-radius:10px;background:var(--dcm-card);
		  border:1px solid var(--dcm-line);gap:2px}
		.dcm-seg button{position:relative;z-index:1;width:36px;height:24px;border:0;background:none;cursor:pointer;
		  font-size:11px;font-weight:600;letter-spacing:.04em;color:var(--dcm-text-3);border-radius:8px;
		  font-family:inherit;transition:color .18s ease;padding:0}
		.dcm-seg button[data-on="1"]{color:#fff}
		.dcm-seg-thumb{position:absolute;top:2px;left:2px;width:36px;height:24px;border-radius:8px;
		  background:linear-gradient(145deg,#6b93ff,#3f63e8);box-shadow:0 2px 8px rgba(63,99,232,.42);
		  transition:transform .22s cubic-bezier(.4,.1,.2,1)}

		/* ═══ 搜索 ═══ */
		.dcm-toolbar{display:flex;gap:8px;padding:0 16px 12px;flex:0 0 auto;align-items:center}
		.dcm-search{display:flex;gap:8px;flex:1;min-width:0}
		.dcm-suggest{position:relative;flex:1;display:flex;min-width:0}
		.dcm-field{display:flex;align-items:center;gap:8px;flex:1;min-width:0;padding:0 10px;border-radius:10px;
		  background:var(--dcm-card);border:1px solid var(--dcm-line);transition:border-color .16s ease,background .16s ease}
		.dcm-field:focus-within{border-color:var(--dcm-accent-line);background:var(--dcm-card-hover)}
		.dcm-field>svg{color:var(--dcm-text-3);flex:0 0 auto}
		.dcm-input{flex:1;background:none;border:0;color:inherit;font-size:13px;padding:8px 0;outline:none;
		  font-family:inherit;min-width:0}
		.dcm-input::placeholder{color:var(--dcm-text-3)}
		.dcm-clear{border:0;background:none;color:var(--dcm-text-3);cursor:pointer;display:grid;place-items:center;
		  padding:2px;border-radius:6px;flex:0 0 auto}
		.dcm-clear:hover{color:var(--dcm-text);background:var(--dcm-card-hover)}
		.dcm-suggest-list{position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:60;background:var(--dcm-glass-2);
		  border:1px solid var(--dcm-line-strong);border-radius:12px;overflow:hidden;box-shadow:var(--dcm-shadow);
		  max-height:280px;overflow-y:auto;backdrop-filter:blur(18px)}
		.dcm-suggest-item{display:flex;align-items:center;gap:9px;padding:9px 12px;cursor:pointer;font-size:13px;
		  border-bottom:1px solid var(--dcm-line)}
		.dcm-suggest-item:hover{background:var(--dcm-card-hover)}
		.dcm-suggest-item:last-child{border-bottom:none}
		.dcm-suggest-item>svg{color:var(--dcm-text-3);flex:0 0 auto}
		.dcm-suggest-text{min-width:0}
		.dcm-suggest-name{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
		.dcm-suggest-addr{font-size:11px;color:var(--dcm-text-3);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
		.dcm-btn{cursor:pointer;border:1px solid var(--dcm-line);background:var(--dcm-card);color:inherit;font-size:12px;
		  padding:6px 12px;border-radius:9px;transition:background .16s ease,border-color .16s ease;white-space:nowrap;
		  line-height:1.35;font-family:inherit;display:inline-flex;align-items:center;gap:6px;justify-content:center}
		.dcm-btn:hover{background:var(--dcm-card-hover)}
		.dcm-btn:disabled{opacity:.5;cursor:default}
		.dcm-btn-primary{background:linear-gradient(145deg,#6b93ff,#3f63e8);border-color:transparent;color:#fff;
		  box-shadow:0 4px 14px rgba(63,99,232,.3);padding:8px 16px}
		.dcm-btn-primary:hover{filter:brightness(1.06);background:linear-gradient(145deg,#6b93ff,#3f63e8)}

		/* ═══ 主体 ═══ */
		.dcm-body{display:flex;flex:1 1 auto;min-height:0;padding:0 16px 16px;box-sizing:border-box;gap:14px}
		.dcm-map-wrap{position:relative;flex:1 1 auto;min-width:0;border-radius:16px;overflow:hidden;
		  border:1px solid var(--dcm-line);background:var(--dcm-map-bg);
		  box-shadow:inset 0 0 0 1px rgba(255,255,255,.03),var(--dcm-shadow-sm)}
		.dcm-map{position:absolute;inset:0;z-index:0}
		body[data-ds-dark-theme] .dcm-map{filter:brightness(1.06) contrast(1.04)}
		.dcm-map .amap-logo,.dcm-map .amap-copyright{opacity:.22!important;filter:grayscale(1)}
		.dcm-skyfade{position:absolute;top:0;left:0;right:0;height:64px;z-index:2;pointer-events:none;
		  background:linear-gradient(180deg,rgba(11,14,21,.7) 0%,rgba(11,14,21,.3) 58%,rgba(11,14,21,0) 100%)}
		body:not([data-ds-dark-theme]) .dcm-skyfade{background:linear-gradient(180deg,rgba(238,241,246,.86) 0%,rgba(238,241,246,.44) 55%,rgba(238,241,246,0) 100%)}
		.dcm-vignette{position:absolute;inset:0;z-index:3;pointer-events:none;
		  background:radial-gradient(125% 95% at 50% 44%,rgba(0,0,0,0) 58%,rgba(0,0,0,.14) 82%,rgba(0,0,0,.4) 100%)}
		body:not([data-ds-dark-theme]) .dcm-vignette{background:radial-gradient(125% 95% at 50% 44%,rgba(20,32,60,0) 62%,rgba(20,32,60,.05) 84%,rgba(20,32,60,.14) 100%)}
		.dcm-corner{position:absolute;z-index:4;width:16px;height:16px;border:1.4px solid var(--dcm-line-strong);pointer-events:none;opacity:.65}
		.dcm-corner[data-pos="tl"]{top:10px;left:10px;border-right:0;border-bottom:0;border-radius:5px 0 0 0}
		.dcm-corner[data-pos="tr"]{top:10px;right:10px;border-left:0;border-bottom:0;border-radius:0 5px 0 0}
		.dcm-corner[data-pos="bl"]{bottom:10px;left:10px;border-right:0;border-top:0;border-radius:0 0 0 5px}
		.dcm-corner[data-pos="br"]{bottom:10px;right:10px;border-left:0;border-top:0;border-radius:0 0 5px 0}

		/* HUD */
		.dcm-hud{position:absolute;z-index:6;top:14px;left:14px;display:flex;flex-direction:column;gap:8px;pointer-events:none}
		.dcm-hud-card{pointer-events:auto;display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:12px;
		  background:var(--dcm-glass);border:1px solid var(--dcm-line);backdrop-filter:blur(16px) saturate(1.2);
		  box-shadow:var(--dcm-shadow-sm)}
		.dcm-hud-pulse{width:8px;height:8px;border-radius:50%;background:var(--dcm-accent);flex:0 0 auto;
		  box-shadow:0 0 0 0 rgba(86,134,254,.55);animation:dcmPulse 2.4s ease-out infinite}
		@keyframes dcmPulse{0%{box-shadow:0 0 0 0 rgba(86,134,254,.5)}70%{box-shadow:0 0 0 9px rgba(86,134,254,0)}100%{box-shadow:0 0 0 0 rgba(86,134,254,0)}}
		.dcm-hud-name{font-size:12px;font-weight:600;line-height:1.3;white-space:nowrap}
		.dcm-hud-meta{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10px;
		  color:var(--dcm-text-3);letter-spacing:.02em;white-space:nowrap;margin-top:1px;font-variant-numeric:tabular-nums}

		/* 图例 */
		.dcm-legend{position:absolute;z-index:6;left:50%;bottom:14px;transform:translateX(-50%);display:flex;align-items:center;gap:5px;
		  padding:6px 10px;border-radius:999px;background:var(--dcm-glass);border:1px solid var(--dcm-line);
		  backdrop-filter:blur(16px) saturate(1.2);box-shadow:var(--dcm-shadow-sm);pointer-events:auto}
		.dcm-legend-item{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;color:var(--dcm-text-2);white-space:nowrap}
		.dcm-legend-item+.dcm-legend-item{margin-left:4px;padding-left:9px;border-left:1px solid var(--dcm-line)}
		.dcm-dot{width:7px;height:7px;border-radius:50%;flex:0 0 auto;display:inline-block}
		.dcm-dot-todo{background:var(--dcm-todo);box-shadow:0 0 8px rgba(245,165,36,.5)}
		.dcm-dot-trip{background:var(--dcm-trip);box-shadow:0 0 8px rgba(77,176,255,.5)}
		.dcm-dot-home{background:#fff;border:1.5px solid var(--dcm-accent);box-shadow:0 0 8px rgba(86,134,254,.45)}

		/* 控件 */
		.dcm-ctl{position:absolute;z-index:6;right:14px;bottom:14px;display:flex;flex-direction:column;gap:6px;align-items:center}
		.dcm-ctl-group{display:flex;flex-direction:column;border-radius:12px;overflow:hidden;
		  background:var(--dcm-glass);border:1px solid var(--dcm-line);backdrop-filter:blur(16px) saturate(1.2);
		  box-shadow:var(--dcm-shadow-sm)}
		.dcm-ctl-btn{width:32px;height:30px;border:0;background:none;color:var(--dcm-text-2);cursor:pointer;
		  display:grid;place-items:center;transition:background .14s ease,color .14s ease;font-family:inherit;padding:0}
		.dcm-ctl-btn:hover{background:var(--dcm-card-hover);color:var(--dcm-text)}
		.dcm-ctl-btn+.dcm-ctl-btn{border-top:1px solid var(--dcm-line)}
		.dcm-compass{width:38px;height:38px;border-radius:50%;background:var(--dcm-glass);border:1px solid var(--dcm-line);
		  backdrop-filter:blur(16px);box-shadow:var(--dcm-shadow-sm);cursor:pointer;display:grid;place-items:center;
		  position:relative;transition:background .14s ease;padding:0;font-family:inherit}
		.dcm-compass:hover{background:var(--dcm-card-hover)}
		.dcm-compass-needle{width:2px;height:24px;position:relative;transition:transform .28s cubic-bezier(.4,.1,.2,1);margin-top:6px}
		.dcm-compass-needle::before{content:"";position:absolute;top:0;left:-2.5px;border-left:3.5px solid transparent;
		  border-right:3.5px solid transparent;border-bottom:11px solid var(--dcm-accent)}
		.dcm-compass-needle::after{content:"";position:absolute;bottom:0;left:-2.5px;border-left:3.5px solid transparent;
		  border-right:3.5px solid transparent;border-top:11px solid rgba(255,255,255,.3)}
		body:not([data-ds-dark-theme]) .dcm-compass-needle::after{border-top-color:rgba(15,20,32,.28)}
		.dcm-compass-n{position:absolute;top:1.5px;left:50%;transform:translateX(-50%);font-size:7.5px;font-weight:700;
		  color:var(--dcm-text-3);letter-spacing:.05em}

		/* 提示 / 状态 */
		.dcm-toast{position:absolute;z-index:8;right:14px;top:14px;max-width:min(360px,calc(100% - 320px));
		  display:flex;align-items:center;gap:7px;font-size:12px;color:var(--dcm-text);background:var(--dcm-glass-2);
		  border:1px solid var(--dcm-line-strong);padding:7px 14px;border-radius:999px;backdrop-filter:blur(18px);
		  box-shadow:var(--dcm-shadow-sm);animation:dcmToastIn .26s cubic-bezier(.2,.9,.3,1);white-space:nowrap;
		  overflow:hidden;text-overflow:ellipsis;pointer-events:none}
		@keyframes dcmToastIn{from{opacity:0;transform:translateY(-8px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
		.dcm-loading{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
		  gap:14px;font-size:12px;color:var(--dcm-text-3);z-index:9;background:linear-gradient(180deg,#0c1017,#0a0d12)}
		body:not([data-ds-dark-theme]) .dcm-loading{background:linear-gradient(180deg,#f6f8fb,#eef1f6)}
		.dcm-skeleton{width:180px;height:6px;border-radius:999px;background:var(--dcm-card);overflow:hidden;position:relative}
		.dcm-skeleton::after{content:"";position:absolute;inset:0;
		  background:linear-gradient(90deg,transparent,rgba(86,134,254,.55),transparent);
		  transform:translateX(-100%);animation:dcmShimmer 1.2s infinite}
		@keyframes dcmShimmer{to{transform:translateX(100%)}}
		.dcm-map-fail{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12.5px;
		  color:var(--dcm-text-3);text-align:center;padding:28px;line-height:1.75;z-index:9}
		.dcm-expand-float{position:absolute;top:14px;right:14px;z-index:40;display:none;align-items:center;gap:6px;
		  cursor:pointer;border:1px solid var(--dcm-line-strong);background:var(--dcm-glass);color:var(--dcm-text);
		  font-size:12px;padding:6px 12px;border-radius:10px;backdrop-filter:blur(14px);box-shadow:var(--dcm-shadow-sm);font-family:inherit}
		.dcm-expand-float:hover{background:var(--dcm-card-hover)}
		.dcm-map-wrap[data-collapsed="1"] .dcm-expand-float{display:flex}
		.dcm-map-wrap[data-collapsed="1"] .dcm-hud,.dcm-map-wrap[data-collapsed="1"] .dcm-legend{display:none}
		.dcm-map-wrap[data-collapsed="1"] .dcm-toast{top:56px}

		/* 选中地点浮卡 */
		.dcm-placecard{position:absolute;z-index:7;left:50%;bottom:56px;transform:translateX(-50%);width:min(340px,calc(100% - 150px));
		  background:var(--dcm-glass-2);border:1px solid var(--dcm-line-strong);border-radius:14px;padding:12px 14px;
		  backdrop-filter:blur(20px) saturate(1.2);box-shadow:var(--dcm-shadow);animation:dcmCardIn .22s cubic-bezier(.2,.9,.3,1)}
		@keyframes dcmCardIn{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
		.dcm-placecard-head{display:flex;align-items:center;gap:9px}
		.dcm-placecard-icon{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;flex:0 0 auto;color:#fff}
		.dcm-placecard-icon[data-kind="todo"]{background:linear-gradient(145deg,#ffb457,#ef8a1c);box-shadow:0 3px 10px rgba(239,138,28,.38)}
		.dcm-placecard-icon[data-kind="trip"]{background:linear-gradient(145deg,#6fb7ff,#2f7ce0);box-shadow:0 3px 10px rgba(47,124,224,.38)}
		.dcm-placecard-name{flex:1;min-width:0;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
		.dcm-placecard-meta{font-size:11px;color:var(--dcm-text-3);margin-top:7px;line-height:1.6;
		  overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
		.dcm-placecard-actions{display:flex;gap:6px;margin-top:10px}

		/* 标记栏 */
		.dcm-side{width:316px;flex:0 0 316px;min-width:0;border:1px solid var(--dcm-line);border-radius:16px;
		  background:linear-gradient(180deg,var(--dcm-card),transparent 42%);overflow:auto;padding:0 12px 12px;
		  box-sizing:border-box;transition:width .2s ease,flex-basis .2s ease,opacity .2s ease}
		.dcm-side[data-collapsed="1"]{width:0;flex-basis:0;border:0;padding:0;opacity:0;overflow:hidden}
		.dcm-side::-webkit-scrollbar{width:6px}
		.dcm-side::-webkit-scrollbar-thumb{background:rgba(125,137,160,.35);border-radius:3px}
		.dcm-side::-webkit-scrollbar-track{background:transparent}
		.dcm-side-head{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;margin:0 -12px 10px;
		  padding:12px 12px 10px;background:var(--dsw-alias-bg-base,#111318);border-bottom:1px solid var(--dcm-line)}
		body:not([data-ds-dark-theme]) .dcm-side-head{background:#fff}
		.dcm-side-title{font-size:12px;font-weight:600;color:var(--dcm-text-2);display:flex;align-items:center;gap:7px;flex:1}
		.dcm-count{font-size:10px;font-weight:600;color:var(--dcm-text-3);background:var(--dcm-card);
		  border:1px solid var(--dcm-line);border-radius:999px;padding:1px 7px;min-width:16px;text-align:center}
		.dcm-collapse-btn{width:24px;height:24px;flex:0 0 auto;border-radius:7px;border:1px solid var(--dcm-line);background:var(--dcm-card);
		  color:var(--dcm-text-3);cursor:pointer;display:grid;place-items:center;padding:0;transition:all .14s ease}
		.dcm-collapse-btn:hover{color:var(--dcm-text);background:var(--dcm-card-hover);border-color:var(--dcm-line-strong)}
		.dcm-section{border:1px solid var(--dcm-line);background:var(--dcm-card);border-radius:12px;padding:11px 12px;margin-bottom:10px}
		.dcm-section-accent{border-color:var(--dcm-accent-line);
		  background:linear-gradient(160deg,var(--dcm-accent-soft),transparent 72%)}
		.dcm-section-title{font-size:11.5px;font-weight:600;color:var(--dcm-text-2);display:flex;align-items:center;gap:7px;margin-bottom:9px}
		.dcm-section-title>svg{color:var(--dcm-accent)}
		.dcm-tabs{display:flex;gap:3px;margin-bottom:10px;padding:3px;border-radius:10px;background:var(--dcm-card);border:1px solid var(--dcm-line)}
		.dcm-tab{flex:1;cursor:pointer;border:0;background:none;color:var(--dcm-text-3);padding:6px 8px;border-radius:8px;
		  font-size:11.5px;text-align:center;transition:all .18s ease;font-family:inherit}
		.dcm-tab:hover{color:var(--dcm-text-2)}
		.dcm-tab[data-on="1"]{background:var(--dcm-glass-2);color:var(--dcm-text);box-shadow:var(--dcm-shadow-sm);font-weight:600}
		.dcm-list{display:flex;flex-direction:column;gap:9px}
		.dcm-card{position:relative;border:1px solid var(--dcm-line);background:var(--dcm-card);border-radius:12px;
		  padding:11px 12px 10px 14px;overflow:hidden;transition:border-color .16s ease,background .16s ease}
		.dcm-card::before{content:"";position:absolute;left:0;top:10px;bottom:10px;width:2.5px;border-radius:0 2px 2px 0}
		.dcm-card[data-kind="todo"]::before{background:var(--dcm-todo)}
		.dcm-card[data-kind="trip"]::before{background:var(--dcm-trip)}
		.dcm-card:hover{border-color:var(--dcm-line-strong);background:var(--dcm-card-hover)}
		.dcm-card[data-done="1"]{opacity:.5}
		.dcm-card[data-active="1"]{border-color:var(--dcm-accent-line);box-shadow:0 0 0 1px var(--dcm-accent-line) inset}
		.dcm-card-top{display:flex;align-items:center;gap:8px}
		.dcm-card-icon{width:22px;height:22px;border-radius:7px;display:grid;place-items:center;flex:0 0 auto;color:#fff}
		.dcm-card[data-kind="todo"] .dcm-card-icon{background:linear-gradient(145deg,#ffb457,#ef8a1c)}
		.dcm-card[data-kind="trip"] .dcm-card-icon{background:linear-gradient(145deg,#6fb7ff,#2f7ce0)}
		.dcm-card-name{font-size:13px;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;
		  white-space:nowrap;cursor:pointer;transition:color .14s ease}
		.dcm-card-name:hover{color:var(--dcm-accent)}
		.dcm-badge{font-size:9.5px;padding:2px 7px;border-radius:999px;flex:0 0 auto;white-space:nowrap;font-weight:500}
		.dcm-badge[data-kind="todo"]{background:var(--dcm-todo-soft);color:var(--dcm-todo)}
		.dcm-badge[data-kind="trip"]{background:var(--dcm-trip-soft);color:var(--dcm-trip)}
		.dcm-card-meta{display:flex;flex-direction:column;gap:3px;margin-top:7px}
		.dcm-meta-row{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--dcm-text-3);line-height:1.5;min-width:0}
		.dcm-meta-row>svg{flex:0 0 auto;opacity:.75}
		.dcm-meta-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
		.dcm-card-actions{display:flex;gap:5px;margin-top:9px;flex-wrap:wrap}
		.dcm-chip{cursor:pointer;border:1px solid var(--dcm-line);background:var(--dcm-card);color:var(--dcm-text-2);
		  font-size:10.5px;padding:3.5px 8px;border-radius:7px;font-family:inherit;display:inline-flex;align-items:center;gap:4px;
		  transition:background .14s ease,color .14s ease,border-color .14s ease;line-height:1.3}
		.dcm-chip:hover{background:var(--dcm-card-hover);color:var(--dcm-text)}
		.dcm-chip[data-on="1"]{color:var(--dcm-accent);border-color:var(--dcm-accent-line);background:var(--dcm-accent-soft)}
		.dcm-chip-danger:hover{color:#ff8b8b;border-color:rgba(255,139,139,.38);background:rgba(255,139,139,.1)}
		.dcm-edit-row{display:flex;gap:6px;margin-top:9px}
		.dcm-edit-input{flex:1;background:var(--dcm-glass-2);border:1px solid var(--dcm-line-strong);border-radius:8px;
		  color:inherit;font-size:12px;padding:5px 9px;outline:none;font-family:inherit;min-width:0}
		.dcm-edit-input:focus{border-color:var(--dcm-accent-line)}
		.dcm-empty{display:flex;flex-direction:column;align-items:center;gap:9px;font-size:11.5px;color:var(--dcm-text-3);
		  padding:26px 10px;line-height:1.7;text-align:center}
		.dcm-empty svg{opacity:.45}
		.dcm-route-step{display:flex;gap:8px;font-size:11px;color:var(--dcm-text-2);padding:6px 0;
		  border-bottom:1px dashed var(--dcm-line);line-height:1.55}
		.dcm-route-step:last-child{border-bottom:none}
		.dcm-step-idx{flex:0 0 auto;width:16px;height:16px;border-radius:5px;background:var(--dcm-accent-soft);
		  color:var(--dcm-accent);font-size:9.5px;font-weight:700;display:grid;place-items:center;margin-top:1px}
		.dcm-route-seg{display:flex;gap:5px;margin-bottom:9px;padding:3px;border-radius:9px;background:var(--dcm-card);
		  border:1px solid var(--dcm-line)}
		.dcm-route-seg .dcm-btn{flex:1;border:0;background:none;padding:5px 6px;font-size:11px;border-radius:7px;color:var(--dcm-text-3)}
		.dcm-route-seg .dcm-btn:hover{background:var(--dcm-card-hover);color:var(--dcm-text-2)}
		.dcm-route-seg .dcm-btn[data-on="1"]{background:var(--dcm-glass-2);color:var(--dcm-text);box-shadow:var(--dcm-shadow-sm);font-weight:600}
		.dcm-route-sum{display:flex;gap:14px;margin-bottom:9px;font-size:11px;color:var(--dcm-text-2)}
		.dcm-route-sum b{font-size:13px;font-weight:600;color:var(--dcm-text);margin-right:3px}

		@media (max-width:960px){
		  .dcm-body{flex-direction:column}
		  .dcm-side{width:100%;flex:0 0 auto;max-height:46%}
		  .dcm-side[data-collapsed="1"]{width:100%;flex-basis:0;max-height:0;padding:0;border:0}
		  .dcm-sub{display:none}
		}
		@media (max-width:640px){
		  .dcm-head{padding:10px 12px 8px}
		  .dcm-toolbar{padding:0 12px 10px}
		  .dcm-body{padding:0 12px 12px}
		  .dcm-legend{display:none}
		}

		/* 地图标记（AMap.Marker content，挂载在 body 外的地图容器里，需全局） */
		.dcm-pin-anchor{position:relative;width:0;height:0}
		.dcm-pin{position:absolute;left:0;bottom:0;transform:translateX(-50%);display:flex;flex-direction:column;
		  align-items:center;cursor:pointer;pointer-events:auto;transition:transform .2s cubic-bezier(.3,1.4,.5,1)}
		.dcm-pin:hover{transform:translateX(-50%) translateY(-3px) scale(1.06);z-index:30}
		.dcm-pin-shape{display:block;filter:drop-shadow(0 5px 9px rgba(0,0,0,.42));transition:filter .2s ease}
		.dcm-pin:hover .dcm-pin-shape{filter:drop-shadow(0 8px 15px rgba(0,0,0,.5))}
		.dcm-pin-active .dcm-pin-shape{filter:drop-shadow(0 6px 18px rgba(86,134,254,.72))}
		.dcm-pin-active{transform:translateX(-50%) translateY(-4px) scale(1.1);z-index:40}
		.dcm-pin-done{opacity:.55;filter:saturate(.5)}
		.dcm-pin-halo{position:absolute;left:50%;bottom:-4px;width:26px;height:9px;transform:translateX(-50%);
		  border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.45),transparent 72%);pointer-events:none}
		.dcm-pin-active .dcm-pin-halo{background:radial-gradient(ellipse,rgba(86,134,254,.55),transparent 72%);animation:dcmHalo 1.8s ease-out infinite}
		@keyframes dcmHalo{0%,100%{opacity:.55;transform:translateX(-50%) scale(1)}50%{opacity:.9;transform:translateX(-50%) scale(1.18)}}
		.dcm-pin-label{position:absolute;bottom:calc(100% - 2px);left:50%;transform:translateX(-50%) translateY(3px);
		  white-space:nowrap;font-size:10.5px;font-weight:500;line-height:1.3;color:#fff;background:rgba(14,18,26,.88);
		  padding:2.5px 8px;border-radius:6px;border:1px solid rgba(255,255,255,.14);opacity:0;pointer-events:none;
		  transition:opacity .16s ease,transform .16s ease;backdrop-filter:blur(6px);max-width:180px;overflow:hidden;
		  text-overflow:ellipsis;box-shadow:0 4px 12px rgba(0,0,0,.35)}
		.dcm-pin:hover .dcm-pin-label,.dcm-pin-active .dcm-pin-label{opacity:1;transform:translateX(-50%) translateY(0)}
		.dcm-home-pin{position:absolute;left:0;bottom:0;transform:translate(-50%,50%);width:22px;height:22px;
		  display:grid;place-items:center;pointer-events:none}
		.dcm-home-ring{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(86,134,254,.62);
		  animation:dcmRing 2.6s ease-out infinite}
		@keyframes dcmRing{0%{transform:scale(.5);opacity:1}80%{transform:scale(1.5);opacity:0}100%{opacity:0}}
		.dcm-home-core{width:11px;height:11px;border-radius:50%;background:#fff;border:2.5px solid #5686fe;
		  box-shadow:0 2px 8px rgba(0,0,0,.45),0 0 0 4px rgba(86,134,254,.16)}

		/* ═══ 课表视图 ═══ */
		.dcm-tt{display:flex;flex-direction:column;gap:10px;flex:1 1 auto;height:100%;min-height:0;min-width:0;padding:2px 2px 10px;box-sizing:border-box}
		.dcm-tt-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;flex:0 0 auto}
		.dcm-tt-term{display:flex;align-items:center;gap:6px}
		.dcm-tt-label{font-size:11px;color:var(--dcm-text-3);white-space:nowrap}
		.dcm-tt-date{width:132px;flex:0 0 auto}
		.dcm-tt-num{width:64px;flex:0 0 auto;text-align:center}
		.dcm-tt-actions{display:flex;align-items:center;gap:6px;margin-left:auto}
		.dcm-tt-save{font-size:10.5px;color:var(--dcm-text-3);min-width:44px;text-align:right}
		.dcm-tt-save[data-state="saved"]{color:#4ec98b}
		.dcm-tt-save[data-state="error"]{color:#ff8b8b}
		.dcm-tt-hint{font-size:10.5px;color:var(--dcm-text-3);line-height:1.6;flex:0 0 auto}
		.dcm-tt-list{display:flex;flex-direction:column;gap:9px;overflow:auto;flex:1 1 auto;min-height:0;padding-right:2px}
		.dcm-tt-list::-webkit-scrollbar{width:6px}
		.dcm-tt-list::-webkit-scrollbar-thumb{background:rgba(125,137,160,.35);border-radius:3px}
		.dcm-dropzone{display:flex;align-items:center;justify-content:center;padding:14px 16px;border-radius:10px;
		  border:1.5px dashed var(--dcm-line-strong);background:var(--dcm-card);cursor:pointer;
		  transition:border-color .16s ease,background .16s ease;text-align:center}
		.dcm-dropzone:hover,.dcm-dropzone[data-hot="1"]{border-color:var(--dcm-accent-line);background:var(--dcm-accent-soft)}
		.dcm-dropzone-text{font-size:11.5px;color:var(--dcm-text-3);line-height:1.6}
		.dcm-dropzone[data-hot="1"] .dcm-dropzone-text{color:var(--dcm-accent)}
		.dcm-tt-card{cursor:default}
		.dcm-tt-dow{font-size:9px;font-weight:700;letter-spacing:0}
		.dcm-tt-form{display:flex;flex-direction:column;gap:7px}
		.dcm-tt-form-row{display:flex;align-items:center;gap:6px}
		.dcm-tt-form-row .dcm-edit-input{flex:1;min-width:0}
		.dcm-tt-sel{flex:0 0 auto;font-size:11.5px;padding:5px 24px 5px 8px;max-width:96px}
		.dcm-tt-clock{flex:0 0 68px!important;width:68px;text-align:center;font-variant-numeric:tabular-nums}
		.dcm-tt-dash{color:var(--dcm-text-3);font-size:11px;flex:0 0 auto}
		.dcm-tt-foot{display:flex;align-items:center;gap:10px;flex:0 0 auto;padding-top:2px}
		.dcm-tt-count{font-size:10.5px;color:var(--dcm-text-3)}
		.dcm-modal-mask{position:fixed;inset:0;z-index:1200;background:rgba(6,9,14,.62);backdrop-filter:blur(6px);
		  display:flex;align-items:center;justify-content:center;padding:24px}
		.dcm-modal{width:min(680px,100%);max-height:88vh;display:flex;flex-direction:column;
		  background:var(--dcm-glass-2);border:1px solid var(--dcm-line-strong);border-radius:16px;
		  box-shadow:var(--dcm-shadow);overflow:hidden;backdrop-filter:blur(22px) saturate(1.2)}
		.dcm-modal-head{display:flex;align-items:center;gap:10px;padding:13px 16px;font-size:13px;font-weight:600;
		  border-bottom:1px solid var(--dcm-line);flex:0 0 auto}
		.dcm-modal-head>span:first-child{flex:1}
		.dcm-modal-body{padding:14px 16px 16px;overflow:auto;display:flex;flex-direction:column;gap:10px;min-height:0}
		.dcm-modal-tip{font-size:11px;color:var(--dcm-text-3);line-height:1.65}
		.dcm-textarea{width:100%;min-height:168px;box-sizing:border-box;resize:vertical;background:var(--dcm-card);
		  border:1px solid var(--dcm-line);border-radius:10px;color:inherit;font-size:12px;line-height:1.7;
		  padding:10px 12px;outline:none;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
		.dcm-textarea:focus{border-color:var(--dcm-accent-line)}
		.dcm-modal-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
		.dcm-parse{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--dcm-line);padding-top:10px}
		.dcm-parse-sum{font-size:11.5px;color:var(--dcm-text-2);font-weight:600}
		.dcm-parse-err{font-size:10.5px;color:#ff9c9c;line-height:1.7;background:rgba(255,110,110,.08);
		  border:1px solid rgba(255,110,110,.2);border-radius:8px;padding:7px 10px}
		.dcm-parse-list{display:flex;flex-direction:column;gap:4px;max-height:230px;overflow:auto}
		.dcm-parse-item{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--dcm-text-2);
		  padding:4px 6px;border-radius:6px;background:var(--dcm-card);flex-wrap:wrap}
		.dcm-parse-dow{color:var(--dcm-accent);font-weight:600;flex:0 0 auto}
		.dcm-parse-name{font-weight:600;color:var(--dcm-text);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
		.dcm-parse-meta{color:var(--dcm-text-3);font-size:10.5px;flex:0 0 auto}
		.dcm-parse-book{color:var(--dcm-todo);font-size:10.5px;flex:1 1 100%}
		.dcm-maintab{display:flex;gap:3px;padding:3px;border-radius:10px;background:var(--dcm-card);
		  border:1px solid var(--dcm-line);flex:0 0 auto}
		.dcm-maintab button{flex:1;border:0;background:none;color:var(--dcm-text-3);font-size:11.5px;padding:5px 14px;
		  border-radius:7px;cursor:pointer;font-family:inherit;white-space:nowrap;transition:all .16s ease}
		.dcm-maintab button[data-on="1"]{background:var(--dcm-glass-2);color:var(--dcm-text);box-shadow:var(--dcm-shadow-sm);font-weight:600}
		.dcm-wx{font-size:10.5px;color:var(--dcm-text-3)}
		.dcm-card-weather{display:flex;align-items:center;gap:5px;font-size:10.5px;color:var(--dcm-text-3);margin-top:2px}
		`;
		function useStyles(id) {
		  (0, import_react2.useEffect)(() => {
		    const el = document.createElement("style");
		    el.setAttribute("data-plugin", id);
		    el.textContent = CSS;
		    document.head.appendChild(el);
		    return () => {
		      el.remove();
		    };
		  }, [id]);
		}
		var SKY_DARK = "rgba(13,16,23,1)";
		var SKY_LIGHT = "rgba(238,241,246,1)";
		function applySky(map) {
		  if (!map) return;
		  const color = readDark() ? SKY_DARK : SKY_LIGHT;
		  try {
		    if (map.setSkyColor) map.setSkyColor(color);
		  } catch {
		  }
		  try {
		    if (map.setSkyOpacity) map.setSkyOpacity(0);
		  } catch {
		  }
		}
		function readDark() {
		  if (typeof document === "undefined" || !document.body) return true;
		  return document.body.hasAttribute("data-ds-dark-theme");
		}
		function useDarkTheme() {
		  const [dark, setDark] = (0, import_react2.useState)(readDark);
		  (0, import_react2.useEffect)(() => {
		    if (typeof MutationObserver === "undefined") return void 0;
		    const obs = new MutationObserver(() => setDark(readDark()));
		    obs.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme"] });
		    return () => obs.disconnect();
		  }, []);
		  return dark;
		}
		function loadAmapScript() {
		  if (window.__amapPromise) return window.__amapPromise;
		  window.__amapPromise = new Promise(async (resolve, reject) => {
		    if (window.AMap) {
		      resolve(window.AMap);
		      return;
		    }
		    let cfg = null;
		    try {
		      cfg = await (await fetch(AMAP_API)).json();
		    } catch {
		      cfg = null;
		    }
		    const key = cfg && cfg.key ? String(cfg.key) : "";
		    const security = cfg && cfg.security ? String(cfg.security) : "";
		    if (!key || !security) {
		      reject(new Error(CONFIG_HINT));
		      return;
		    }
		    window._AMapSecurityConfig = { securityJsCode: security };
		    const script = document.createElement("script");
		    script.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(key)}&plugin=${encodeURIComponent(AMAP_PLUGINS)}`;
		    script.async = true;
		    script.onload = () => {
		      if (window.AMap) resolve(window.AMap);
		      else reject(new Error("SDK 未定义 AMap"));
		    };
		    script.onerror = () => reject(new Error("高德地图 SDK 加载失败"));
		    document.head.appendChild(script);
		  });
		  return window.__amapPromise;
		}
		function parseTimeHint(text) {
		  let m = text.match(/(\d{1,2})[:：](\d{2})/);
		  if (m) return { hour: Number(m[1]), minute: Number(m[2]), dayOffset: 0 };
		  m = text.match(/(凌晨|早上|上午|中午|下午|晚上|傍晚)?\s*(\d{1,2})点(半|一刻|三刻)?/);
		  if (m) {
		    let minute = 0;
		    if (m[3] === "半") minute = 30;
		    else if (m[3] === "一刻") minute = 15;
		    else if (m[3] === "三刻") minute = 45;
		    let hour = Number(m[2]);
		    const tag = m[1] || "";
		    if (tag === "下午" || tag === "晚上" || tag === "傍晚") hour = hour % 12 + 12;
		    else if (tag === "中午") hour = hour < 3 ? hour + 12 : hour;
		    else if (tag === "凌晨") hour = hour % 12;
		    return { hour, minute, dayOffset: 0 };
		  }
		  if (/(明天|明日)/.test(text)) return { hour: 8, minute: 0, dayOffset: 1 };
		  if (/后天/.test(text)) return { hour: 8, minute: 0, dayOffset: 2 };
		  return null;
		}
		function stripTimePhrase(text) {
		  return text.replace(/(凌晨|早上|上午|中午|下午|晚上|傍晚)?\s*\d{1,2}[:：]\d{2}/g, " ").replace(/(凌晨|早上|上午|中午|下午|晚上|傍晚)?\s*\d{1,2}点(半|一刻|三刻)?/g, " ").replace(/(明天|明日|后天)/g, " ").replace(/\s+/g, " ").trim();
		}
		function absDate(dayOffset) {
		  const d = /* @__PURE__ */ new Date();
		  d.setDate(d.getDate() + (dayOffset || 0));
		  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
		}
		function todayStr() {
		  return absDate(0);
		}
		function dateLabel(dateStr) {
		  if (!dateStr) return "";
		  if (dateStr === todayStr()) return "今天";
		  if (dateStr === absDate(1)) return "明天";
		  if (dateStr === absDate(2)) return "后天";
		  const parts = dateStr.split("-");
		  return `${Number(parts[1])}月${Number(parts[2])}日`;
		}
		function fmtTime(hour, minute) {
		  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
		}
		function requestNotifyPerm() {
		  try {
		    if (!("Notification" in window)) return Promise.resolve("unsupported");
		    if (window.Notification.permission === "granted") return Promise.resolve("granted");
		    if (window.Notification.permission === "denied") return Promise.resolve("denied");
		    return window.Notification.requestPermission();
		  } catch {
		    return Promise.resolve("unsupported");
		  }
		}
		function Svg({ size = 14, children, strokeWidth = 1.7 }) {
		  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		    "svg",
		    {
		      width: size,
		      height: size,
		      viewBox: "0 0 24 24",
		      fill: "none",
		      stroke: "currentColor",
		      strokeWidth,
		      strokeLinecap: "round",
		      strokeLinejoin: "round",
		      "aria-hidden": "true",
		      children
		    }
		  );
		}
		var IconMap = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 4 3.8 6v14L9 18l6 2 5.2-2V4L15 6 9 4Z" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 4v14M15 6v14" })
		] });
		var IconSearch = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "11", cy: "11", r: "7" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m20 20-3.6-3.6" })
		] });
		var IconClose = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M6 6l12 12M18 6 6 18" }) });
		var IconPin = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "10", r: "2.5" })
		] });
		var IconClock = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "12", r: "8.5" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 7.5V12l3 1.8" })
		] });
		var IconRoute = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "6", cy: "18", r: "2.4" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "18", cy: "6", r: "2.4" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M8.4 18h5.1a3 3 0 0 0 0-6H10a3 3 0 0 1 0-6h5.6" })
		] });
		var IconEdit = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M14.5 5.5l3 3" })
		] });
		var IconShare = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 15V4m0 0L8 8m4-4 4 4" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" })
		] });
		var IconCheck = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m5 12.5 4.5 4.5L19 7" }) });
		var IconUndo = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 9h10a5 5 0 0 1 0 10H9" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m8 5-4 4 4 4" })
		] });
		var IconTrash = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 7h16M10 4h4M6 7l1 13h10l1-13" }) });
		var IconBell = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7Z" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M10.5 20a2 2 0 0 0 3 0" })
		] });
		var IconPlus = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 5v14M5 12h14" }) });
		var IconMinus = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Svg, { ...p, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5 12h14" }) });
		var IconTarget = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "12", r: "7.5" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "12", r: "2" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 2v3M12 19v3M2 12h3M19 12h3" })
		] });
		var IconPanel = (p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Svg, { ...p, children: [
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "3.5", y: "4.5", width: "17", height: "15", rx: "3" }),
		  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M14.5 4.5v15" })
		] });
		function esc(s) {
		  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
		}
		function pinHtml(mk, active) {
		  const kind = mk.kind === "todo" ? "todo" : "trip";
		  const uid = String(mk.id || Math.random()).replace(/[^a-zA-Z0-9]/g, "");
		  const grad = "dcmG" + uid;
		  const stops = kind === "todo" ? ["#ffc46e", "#ef8a1c"] : ["#7dc2ff", "#2f7ce0"];
		  const glyph = kind === "todo" ? '<path d="M18.4 23.6l3.7 3.7 7.4-7.6" stroke="#9a5300" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' : '<circle cx="23" cy="23" r="5.6" fill="none" stroke="#1a5aa6" stroke-width="3.1"/><path d="M23 14.6V18M23 28v3.4M14.6 23H18M28 23h3.4" stroke="#1a5aa6" stroke-width="3.1" stroke-linecap="round"/>';
		  const cls = ["dcm-pin", `dcm-pin-${kind}`];
		  if (active) cls.push("dcm-pin-active");
		  if (mk.done) cls.push("dcm-pin-done");
		  return '<div class="dcm-pin-anchor"><div class="' + cls.join(" ") + `" data-hover="0"><svg class="dcm-pin-shape" width="36" height="46" viewBox="0 0 46 58" aria-hidden="true"><defs><linearGradient id="${grad}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]}"/></linearGradient></defs><path d="M23 2.6C34.6 2.6 44 11.8 44 23.2c0 14.6-16.2 26.6-21 33.4-4.8-6.8-21-18.8-21-33.4C2 11.8 11.4 2.6 23 2.6Z" fill="url(#${grad})" stroke="rgba(8,12,20,.32)" stroke-width="1.6"/><circle cx="23" cy="23" r="10.2" fill="#fff" fill-opacity=".95"/><g>${glyph}</g></svg><span class="dcm-pin-halo"></span><span class="dcm-pin-label">${esc(mk.name)}</span></div></div>`;
		}
		function homeHtml() {
		  return '<div class="dcm-pin-anchor"><div class="dcm-home-pin"><span class="dcm-home-ring"></span><span class="dcm-home-core"></span></div></div>';
		}
		function MapHud({ map, campus, t }) {
		  const [zoom, setZoom] = (0, import_react2.useState)(DEFAULT_ZOOM);
		  const [rotation, setRotation] = (0, import_react2.useState)(0);
		  const [coord, setCoord] = (0, import_react2.useState)(null);
		  (0, import_react2.useEffect)(() => {
		    if (!map) return;
		    const syncZoom = () => {
		      try {
		        const z = map.getZoom();
		        if (Number.isFinite(z)) setZoom(Math.round(z * 10) / 10);
		      } catch {
		      }
		    };
		    const syncRot = () => {
		      try {
		        setRotation(Math.round(map.getRotation() || 0));
		      } catch {
		      }
		    };
		    const onMove = (ev) => {
		      try {
		        if (ev && ev.lnglat) setCoord([ev.lnglat.getLng(), ev.lnglat.getLat()]);
		      } catch {
		      }
		    };
		    const onLeave = () => setCoord(null);
		    syncZoom();
		    syncRot();
		    map.on("zoomchange", syncZoom);
		    map.on("zoomend", syncZoom);
		    map.on("rotatechange", syncRot);
		    map.on("rotateend", syncRot);
		    map.on("moveend", syncRot);
		    map.on("mousemove", onMove);
		    return () => {
		      try {
		        map.off("zoomchange", syncZoom);
		        map.off("zoomend", syncZoom);
		        map.off("rotatechange", syncRot);
		        map.off("rotateend", syncRot);
		        map.off("moveend", syncRot);
		        map.off("mousemove", onMove);
		      } catch {
		      }
		    };
		  }, [map]);
		  const nudgeZoom = (d) => {
		    if (!map) return;
		    try {
		      map.setZoom(Math.min(20, Math.max(4, map.getZoom() + d)));
		    } catch {
		    }
		  };
		  const resetNorth = () => {
		    if (!map) return;
		    try {
		      map.setRotation(0);
		    } catch {
		    }
		  };
		  const lng = coord ? coord[0] : campus ? campus.center[0] : DEFAULT_CENTER[0];
		  const lat = coord ? coord[1] : campus ? campus.center[1] : DEFAULT_CENTER[1];
		  const readout = `E ${lng.toFixed(5)}   N ${lat.toFixed(5)}`;
		  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-hud", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-hud-card", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-hud-pulse" }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-hud-name", children: campus ? campus.name : t("title") }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-hud-meta", children: [
		          readout,
		          "  ·  Z",
		          zoom.toFixed(1)
		        ] })
		      ] })
		    ] }) }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-legend", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dcm-legend-item", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "dcm-dot dcm-dot-todo" }),
		        t("legendTodo")
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dcm-legend-item", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "dcm-dot dcm-dot-trip" }),
		        t("legendTrip")
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dcm-legend-item", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "dcm-dot dcm-dot-home" }),
		        t("legendHome")
		      ] })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-ctl", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-compass", onClick: resetNorth, title: t("resetNorth"), type: "button", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-compass-n", children: t("north") }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-compass-needle", style: { transform: `rotate(${-rotation}deg)` } })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-ctl-group", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-ctl-btn", onClick: () => nudgeZoom(1), title: t("zoomIn"), type: "button", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPlus, { size: 14 }) }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-ctl-btn", onClick: () => nudgeZoom(-1), title: t("zoomOut"), type: "button", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconMinus, { size: 14 }) })
		      ] })
		    ] })
		  ] });
		}
		function CampusMapPanel({ t, onShare }) {
		  useStyles(PANEL_ID);
		  const dark = useDarkTheme();
		  const [amapState, setAmapState] = (0, import_react2.useState)("loading");
		  const [mapError, setMapError] = (0, import_react2.useState)("");
		  const [mode, setMode] = (0, import_react2.useState)("3d");
		  const [query, setQuery] = (0, import_react2.useState)("");
		  const [suggestions, setSuggestions] = (0, import_react2.useState)([]);
		  const [searching, setSearching] = (0, import_react2.useState)(false);
		  const [markers, setMarkers] = (0, import_react2.useState)([]);
		  const [tab, setTab] = (0, import_react2.useState)("all");
		  const [pendingPlace, setPendingPlace] = (0, import_react2.useState)(null);
		  const [toast, setToast] = (0, import_react2.useState)("");
		  const [sideOpen, setSideOpen] = (0, import_react2.useState)(true);
		  const [home, setHome] = (0, import_react2.useState)(null);
		  const [campusId, setCampusId] = (0, import_react2.useState)(CAMPUSES[0] ? CAMPUSES[0].id : "");
		  const [notifyPerm, setNotifyPerm] = (0, import_react2.useState)("default");
		  const [routeTarget, setRouteTarget] = (0, import_react2.useState)(null);
		  const [routeMode, setRouteMode] = (0, import_react2.useState)("walk");
		  const [routeSteps, setRouteSteps] = (0, import_react2.useState)([]);
		  const [routeSummary, setRouteSummary] = (0, import_react2.useState)(null);
		  const [routeLoading, setRouteLoading] = (0, import_react2.useState)(false);
		  const [editingId, setEditingId] = (0, import_react2.useState)(null);
		  const [editText, setEditText] = (0, import_react2.useState)("");
		  const [selectedId, setSelectedId] = (0, import_react2.useState)("");
		  const [mapInst, setMapInst] = (0, import_react2.useState)(null);
		  const [ready, setReady] = (0, import_react2.useState)(false);
		  const [view, setView] = (0, import_react2.useState)("map");
		  const mapRef = (0, import_react2.useRef)(null);
		  const amapRef = (0, import_react2.useRef)(null);
		  const placeSearchRef = (0, import_react2.useRef)(null);
		  const markerLayerRef = (0, import_react2.useRef)([]);
		  const homeMarkerRef = (0, import_react2.useRef)(null);
		  const routeRef = (0, import_react2.useRef)(null);
		  const routeExtraRef = (0, import_react2.useRef)([]);
		  const remindTimerRef = (0, import_react2.useRef)(null);
		  const toastTimerRef = (0, import_react2.useRef)(null);
		  const campus = (0, import_react2.useMemo)(() => CAMPUSES.find((x) => x.id === campusId) || CAMPUSES[0], [campusId]);
		  const showToast = (0, import_react2.useCallback)((msg) => {
		    setToast(msg);
		    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
		    toastTimerRef.current = window.setTimeout(() => setToast(""), 3200);
		  }, []);
		  (0, import_react2.useEffect)(() => () => {
		    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
		  }, []);
		  (0, import_react2.useEffect)(() => {
		    let disposed = false;
		    loadAmapScript().then((AMap) => {
		      if (disposed || !mapRef.current) return;
		      const map = new AMap.Map(mapRef.current, {
		        center: DEFAULT_CENTER,
		        zoom: DEFAULT_ZOOM,
		        viewMode: "3D",
		        pitch: 38,
		        rotation: 0,
		        mapStyle: readDark() ? STYLE_DARK : STYLE_LIGHT,
		        showBuildingBlock: true,
		        showLabel: true,
		        showSky: false,
		        skyColor: "transparent",
		        features: ["bg", "road", "building", "point"],
		        zooms: [4, 20],
		        resizeEnable: true
		      });
		      amapRef.current = map;
		      applySky(map);
		      placeSearchRef.current = new AMap.PlaceSearch({ pageSize: 10, pageIndex: 1, citylimit: false, extensions: "base" });
		      map.on("click", () => setSelectedId(""));
		      setAmapState("ready");
		      setMapInst(map);
		      window.setTimeout(() => {
		        setReady(true);
		        try {
		          map.resize();
		        } catch {
		        }
		      }, 420);
		    }).catch((error) => {
		      if (!disposed) {
		        setMapError(String(error && error.message ? error.message : error));
		        setAmapState("failed");
		      }
		    });
		    return () => {
		      disposed = true;
		      if (amapRef.current) {
		        try {
		          amapRef.current.destroy();
		        } catch {
		        }
		        amapRef.current = null;
		      }
		      setMapInst(null);
		    };
		  }, []);
		  (0, import_react2.useEffect)(() => {
		    const map = amapRef.current;
		    if (!map || amapState !== "ready") return;
		    try {
		      map.setMapStyle(dark ? STYLE_DARK : STYLE_LIGHT);
		    } catch {
		    }
		    applySky(map);
		  }, [dark, amapState]);
		  (0, import_react2.useEffect)(() => {
		    if ("Notification" in window) setNotifyPerm(window.Notification.permission);
		  }, []);
		  (0, import_react2.useEffect)(() => {
		    const map = amapRef.current;
		    if (!map) return;
		    const timer = window.setTimeout(() => {
		      try {
		        map.resize();
		      } catch {
		      }
		    }, 240);
		    return () => window.clearTimeout(timer);
		  }, [sideOpen, view]);
		  const loadMarkers = (0, import_react2.useCallback)(async () => {
		    try {
		      const d = await (await fetch(MARKER_API)).json();
		      if (d && Array.isArray(d.markers)) setMarkers(d.markers);
		    } catch {
		    }
		  }, []);
		  const loadSettings = (0, import_react2.useCallback)(async () => {
		    try {
		      const d = await (await fetch(SETTINGS_API)).json();
		      if (d && d.home) setHome(d.home);
		    } catch {
		    }
		  }, []);
		  (0, import_react2.useEffect)(() => {
		    loadMarkers();
		    loadSettings();
		  }, [loadMarkers, loadSettings]);
		  const flyTo = (0, import_react2.useCallback)((lng, lat, zoom) => {
		    const map = amapRef.current;
		    if (!map) return;
		    try {
		      map.setZoomAndCenter(zoom || 17, [lng, lat], false, 700);
		    } catch {
		      map.setCenter([lng, lat]);
		      map.setZoom(zoom || 17);
		    }
		  }, []);
		  (0, import_react2.useEffect)(() => {
		    const map = amapRef.current;
		    if (!map || amapState !== "ready") return;
		    const c = CAMPUSES.find((x) => x.id === campusId);
		    const center = home ? [home.lng, home.lat] : c ? c.center : DEFAULT_CENTER;
		    const z = home ? 17 : c ? c.zoom : DEFAULT_ZOOM;
		    try {
		      map.setZoomAndCenter(z, center, false, 700);
		    } catch {
		      map.setCenter(center);
		      map.setZoom(z);
		    }
		  }, [home, campusId, amapState]);
		  const persistMarkers = (0, import_react2.useCallback)(async (next) => {
		    setMarkers(next);
		    try {
		      await fetch(MARKER_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ markers: next }) });
		    } catch {
		    }
		  }, []);
		  const persistSettings = (0, import_react2.useCallback)(async (patch) => {
		    try {
		      await fetch(SETTINGS_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
		    } catch {
		    }
		  }, []);
		  (0, import_react2.useEffect)(() => {
		    const AMap = window.AMap;
		    const map = amapRef.current;
		    if (!map || !AMap || amapState !== "ready") return;
		    markerLayerRef.current.forEach((m) => {
		      try {
		        m.marker.remove();
		      } catch {
		      }
		    });
		    markerLayerRef.current = [];
		    markers.forEach((mk, i) => {
		      const lng = Number(mk.lng), lat = Number(mk.lat);
		      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;
		      const marker = new AMap.Marker({
		        position: [lng, lat],
		        title: mk.name,
		        content: pinHtml(mk, false),
		        zIndex: 100 + i,
		        offset: new AMap.Pixel(0, 0)
		      });
		      marker.on("click", (e) => {
		        try {
		          if (e && e.originEvent && e.originEvent.stopPropagation) e.originEvent.stopPropagation();
		        } catch {
		        }
		        setSelectedId(mk.id);
		      });
		      marker.setMap(map);
		      markerLayerRef.current.push({ id: mk.id, marker, mk });
		    });
		  }, [markers, amapState]);
		  (0, import_react2.useEffect)(() => {
		    markerLayerRef.current.forEach(({ id, marker, mk }) => {
		      try {
		        marker.setContent(pinHtml(mk, id === selectedId));
		      } catch {
		      }
		    });
		  }, [selectedId, markers]);
		  (0, import_react2.useEffect)(() => {
		    const AMap = window.AMap;
		    const map = amapRef.current;
		    if (!map || !AMap || amapState !== "ready") return;
		    if (homeMarkerRef.current) {
		      try {
		        homeMarkerRef.current.remove();
		      } catch {
		      }
		      homeMarkerRef.current = null;
		    }
		    if (!home) return;
		    const marker = new AMap.Marker({ position: [home.lng, home.lat], content: homeHtml(), zIndex: 60, offset: new AMap.Pixel(0, 0) });
		    marker.setMap(map);
		    homeMarkerRef.current = marker;
		  }, [home, amapState]);
		  const switchMode = (0, import_react2.useCallback)((next) => {
		    const map = amapRef.current;
		    setMode(next);
		    if (!map) return;
		    if (next === "3d") {
		      map.setViewMode("3D");
		      map.setPitch(38);
		    } else {
		      map.setViewMode("2D");
		      map.setPitch(0);
		      map.setRotation(0);
		    }
		  }, []);
		  const locateCampus = (0, import_react2.useCallback)(() => {
		    const map = amapRef.current;
		    if (!map) return;
		    const c = CAMPUSES.find((x) => x.id === campusId);
		    const center = home ? [home.lng, home.lat] : c ? c.center : DEFAULT_CENTER;
		    const z = home ? 17 : c ? c.zoom : DEFAULT_ZOOM;
		    try {
		      map.setZoomAndCenter(z, center, false, 600);
		    } catch {
		      map.setCenter(center);
		      map.setZoom(z);
		    }
		  }, [home, campusId]);
		  const onCampusChange = (0, import_react2.useCallback)((e) => {
		    const id = e.target.value;
		    setCampusId(id);
		    const c = CAMPUSES.find((x) => x.id === id);
		    if (c) flyTo(c.center[0], c.center[1], c.zoom);
		  }, [flyTo]);
		  const setAsHome = (0, import_react2.useCallback)(async (place) => {
		    const h = { lng: place.lng, lat: place.lat, name: place.name };
		    setHome(h);
		    await persistSettings({ version: 1, home: h });
		    showToast(`${t("homeSet")}：${place.name}`);
		  }, [persistSettings, showToast, t]);
		  const runSuggest = (0, import_react2.useCallback)((text) => {
		    const AMap = window.AMap;
		    if (!AMap || !text.trim()) {
		      setSuggestions([]);
		      return;
		    }
		    const ps = placeSearchRef.current;
		    if (!ps) return;
		    ps.search(text, (status, result) => {
		      if (status === "complete" && result.poiList && result.poiList.pois) {
		        setSuggestions(result.poiList.pois.slice(0, 8).map((poi) => ({ id: poi.id, name: poi.name, address: poi.address || "", location: poi.location })));
		      } else setSuggestions([]);
		    });
		  }, []);
		  const onQueryChange = (0, import_react2.useCallback)((e) => {
		    const v = e.target.value;
		    setQuery(v);
		    window.clearTimeout(window.__suggestTimer);
		    window.__suggestTimer = window.setTimeout(() => runSuggest(v), 300);
		  }, [runSuggest]);
		  const doSearch = (0, import_react2.useCallback)(async (text) => {
		    const q = (text !== void 0 ? text : query).trim();
		    if (!q) return;
		    setSearching(true);
		    setSuggestions([]);
		    const ps = placeSearchRef.current;
		    const timeHint = parseTimeHint(q);
		    const placeQuery = stripTimePhrase(q) || q;
		    const local = matchPlace(placeQuery);
		    if (local) {
		      const place = { name: local.name, address: local.name, lng: local.lng, lat: local.lat };
		      setPendingPlace(place);
		      setSelectedId("");
		      flyTo(local.lng, local.lat, 17);
		      const timeStr = timeHint ? ` · ${dateLabel(absDate(timeHint.dayOffset))} ${fmtTime(timeHint.hour, timeHint.minute)}` : "";
		      showToast(`${t("placeLabel")}：${place.name}${timeStr}`);
		      setSearching(false);
		      return;
		    }
		    if (!ps) {
		      showToast(t("searchFailed"));
		      setSearching(false);
		      return;
		    }
		    ps.search(placeQuery, (status, result) => {
		      setSearching(false);
		      if (status === "complete" && result.poiList && result.poiList.pois && result.poiList.pois.length) {
		        const poi = result.poiList.pois[0];
		        const lng = poi.location.getLng ? poi.location.getLng() : poi.location.lng;
		        const lat = poi.location.getLat ? poi.location.getLat() : poi.location.lat;
		        const place = { name: poi.name, address: poi.address || [poi.pname, poi.cityname, poi.adname].filter(Boolean).join(""), lng, lat };
		        setPendingPlace(place);
		        setSelectedId("");
		        flyTo(lng, lat, 17);
		        const timeStr = timeHint ? ` · ${dateLabel(absDate(timeHint.dayOffset))} ${fmtTime(timeHint.hour, timeHint.minute)}` : "";
		        showToast(`${t("placeLabel")}：${place.name}${timeStr}`);
		      } else showToast(t("noResult"));
		    });
		  }, [query, t, showToast, flyTo]);
		  const onSearchSubmit = (0, import_react2.useCallback)((e) => {
		    if (e && e.preventDefault) e.preventDefault();
		    doSearch();
		  }, [doSearch]);
		  const mergeClassMarkers = (0, import_react2.useCallback)(async (incoming) => {
		    const byId = new Map(markers.map((m) => [m.id, m]));
		    let added = 0;
		    for (const mk of incoming) {
		      const old = byId.get(mk.id);
		      if (old) {
		        byId.set(mk.id, { ...old, ...mk, done: old.done, notify: old.notify, notifiedKey: old.notifiedKey });
		      } else {
		        byId.set(mk.id, mk);
		        added += 1;
		      }
		    }
		    const next = Array.from(byId.values());
		    await persistMarkers(next);
		    return { added, total: incoming.length };
		  }, [markers, persistMarkers]);
		  const addMarker = (0, import_react2.useCallback)(async (kind) => {
		    if (!pendingPlace) {
		      showToast(t("noResult"));
		      return;
		    }
		    const timeHint = parseTimeHint(query);
		    const marker = {
		      id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
		      kind,
		      name: pendingPlace.name,
		      address: pendingPlace.address || "",
		      lng: pendingPlace.lng,
		      lat: pendingPlace.lat,
		      time: timeHint ? { hour: timeHint.hour, minute: timeHint.minute, date: absDate(timeHint.dayOffset) } : null,
		      detail: "",
		      done: false,
		      notify: !!timeHint,
		      notifiedKey: "",
		      createdAt: Date.now()
		    };
		    await persistMarkers([marker, ...markers]);
		    showToast(t("addSuccess"));
		    setPendingPlace(null);
		    setTab("all");
		  }, [pendingPlace, query, markers, persistMarkers, t, showToast]);
		  const toggleDone = (0, import_react2.useCallback)(async (id) => {
		    await persistMarkers(markers.map((m) => m.id === id ? { ...m, done: !m.done } : m));
		  }, [markers, persistMarkers]);
		  const toggleNotify = (0, import_react2.useCallback)(async (id) => {
		    await persistMarkers(markers.map((m) => m.id === id ? { ...m, notify: !m.notify } : m));
		  }, [markers, persistMarkers]);
		  const removeMarker = (0, import_react2.useCallback)(async (id) => {
		    if (!window.confirm(t("confirmDelete"))) return;
		    await persistMarkers(markers.filter((m) => m.id !== id));
		    if (selectedId === id) setSelectedId("");
		  }, [markers, persistMarkers, t, selectedId]);
		  const flyToMarker = (0, import_react2.useCallback)((mk) => {
		    flyTo(Number(mk.lng), Number(mk.lat), 17);
		    setSelectedId(mk.id);
		  }, [flyTo]);
		  const startEdit = (0, import_react2.useCallback)((mk) => {
		    setEditingId(mk.id);
		    setEditText(mk.detail || "");
		  }, []);
		  const saveEdit = (0, import_react2.useCallback)(async () => {
		    if (!editingId) return;
		    await persistMarkers(markers.map((m) => m.id === editingId ? { ...m, detail: editText } : m));
		    setEditingId(null);
		    setEditText("");
		  }, [editingId, editText, markers, persistMarkers]);
		  const shareToSession = (0, import_react2.useCallback)(async (mk) => {
		    if (onShare) {
		      onShare(mk);
		      showToast(t("shared"));
		    } else showToast(t("searchFailed"));
		  }, [onShare, t, showToast]);
		  const clearRoute = (0, import_react2.useCallback)(() => {
		    if (routeRef.current) {
		      try {
		        routeRef.current.clear();
		      } catch {
		      }
		      routeRef.current = null;
		    }
		    routeExtraRef.current.forEach((m) => {
		      try {
		        m.remove();
		      } catch {
		      }
		    });
		    routeExtraRef.current = [];
		    setRouteSteps([]);
		    setRouteSummary(null);
		    setRouteTarget(null);
		  }, []);
		  const doRoute = (0, import_react2.useCallback)((mk, m) => {
		    const map = amapRef.current;
		    const AMap = window.AMap;
		    if (!map || !AMap) return;
		    if (routeRef.current) {
		      try {
		        routeRef.current.clear();
		      } catch {
		      }
		    }
		    routeExtraRef.current.forEach((x) => {
		      try {
		        x.remove();
		      } catch {
		      }
		    });
		    routeExtraRef.current = [];
		    const c = CAMPUSES.find((x) => x.id === campusId);
		    const from = home ? [home.lng, home.lat] : c ? c.center : DEFAULT_CENTER;
		    const to = [Number(mk.lng), Number(mk.lat)];
		    setRouteLoading(true);
		    setRouteSteps([]);
		    setRouteSummary(null);
		    let inst;
		    if (m === "drive") inst = new AMap.Driving({ map, hideMarkers: true });
		    else if (m === "ride") inst = new AMap.Riding({ map, hideMarkers: true });
		    else inst = new AMap.Walking({ map, hideMarkers: true });
		    routeRef.current = inst;
		    inst.search(from, to, (status, result) => {
		      setRouteLoading(false);
		      if (status === "complete" && result.routes && result.routes.length) {
		        const route = result.routes[0];
		        setRouteSteps((route.steps || []).map((s) => s.instruction || s.text || "").filter(Boolean));
		        if (Number.isFinite(route.distance)) {
		          const km = route.distance < 1e3 ? (route.distance / 1e3).toFixed(2) : (route.distance / 1e3).toFixed(1);
		          setRouteSummary({ km, min: Math.max(1, Math.round((route.time || 0) / 60)) });
		        }
		        try {
		          const s = new AMap.Marker({ position: from, content: homeHtml(), zIndex: 210, offset: new AMap.Pixel(0, 0) });
		          s.setMap(map);
		          routeExtraRef.current.push(s);
		          const e = new AMap.Marker({ position: to, content: pinHtml({ ...mk, done: false }, false), zIndex: 211, offset: new AMap.Pixel(0, 0) });
		          e.setMap(map);
		          routeExtraRef.current.push(e);
		          map.setFitView([s, e], false, [70, 70, 70, 70], 17);
		        } catch {
		        }
		      } else {
		        setRouteSteps([]);
		        showToast(t("noRoute"));
		      }
		    });
		  }, [home, campusId, showToast, t]);
		  const startRoute = (0, import_react2.useCallback)((mk) => {
		    setRouteTarget(mk);
		    doRoute(mk, routeMode);
		  }, [routeMode, doRoute]);
		  const changeRouteMode = (0, import_react2.useCallback)((m) => {
		    setRouteMode(m);
		    if (routeTarget) doRoute(routeTarget, m);
		  }, [routeTarget, doRoute]);
		  (0, import_react2.useEffect)(() => {
		    const check = () => {
		      const now = /* @__PURE__ */ new Date();
		      for (const mk of markers) {
		        if (!mk.notify || mk.done || !mk.time || !mk.time.date) continue;
		        const [y, mo, d] = mk.time.date.split("-").map(Number);
		        const target = new Date(y, mo - 1, d, mk.time.hour, mk.time.minute, 0);
		        const remindAt = target.getTime() - REMIND_ADVANCE_MIN * 6e4;
		        const key = `${mk.time.date}-${mk.time.hour}-${mk.time.minute}`;
		        if (now.getTime() >= remindAt && now.getTime() < target.getTime() + 10 * 6e4 && mk.notifiedKey !== key) {
		          const summary = remindSummary(mk);
		          showToast(`${t.remindToast(mk.name)}${summary ? " · " + summary : ""}`);
		          if ("Notification" in window && window.Notification.permission === "granted") {
		            try {
		              const body = [`${fmtTime(mk.time.hour, mk.time.minute)} ${mk.name}`].concat(summary ? [summary] : []).concat(mk.detail ? [String(mk.detail).replace(/\n+/g, " · ")] : []).join("\n");
		              new window.Notification(mk.source === "timetable" ? "上课提醒" : "校园地图提醒", { body });
		            } catch {
		            }
		          }
		          persistMarkers(markers.map((x) => x.id === mk.id ? { ...x, notifiedKey: key } : x));
		        }
		      }
		    };
		    remindTimerRef.current = window.setInterval(check, 2e4);
		    check();
		    return () => {
		      if (remindTimerRef.current) window.clearInterval(remindTimerRef.current);
		    };
		  }, [markers, persistMarkers, showToast, t]);
		  const grantNotify = (0, import_react2.useCallback)(async () => {
		    const r = await requestNotifyPerm();
		    if (r === "granted") {
		      setNotifyPerm("granted");
		      showToast(t("notifyPermGranted"));
		    } else if (r === "denied") {
		      setNotifyPerm("denied");
		      showToast(t("notifyPermDenied"));
		    }
		  }, [showToast, t]);
		  const visibleMarkers = (0, import_react2.useMemo)(() => tab === "all" ? markers : markers.filter((m) => m.kind === tab), [markers, tab]);
		  const selectedMarker = (0, import_react2.useMemo)(() => markers.find((m) => m.id === selectedId) || null, [markers, selectedId]);
		  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-root", children: [
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-head", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-brand", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-brand-mark", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconMap, { size: 15, strokeWidth: 1.6 }) }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-brand-text", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-title", children: t("title") }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-sub", children: t("subtitle") })
		        ] })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-maintab", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", "data-on": view === "map" ? "1" : "0", onClick: () => setView("map"), children: t("mapTab") }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", "data-on": view === "timetable" ? "1" : "0", onClick: () => setView("timetable"), children: t("ttTab") })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		        "select",
		        {
		          className: "dcm-select",
		          value: campusId,
		          onChange: onCampusChange,
		          title: t("campus"),
		          style: view === "timetable" ? { display: "none" } : void 0,
		          children: CAMPUSES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("option", { value: c.id, children: c.short }, c.id))
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-spacer" }),
		      home && view === "map" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dcm-home-chip", title: `${t("home")}：${home.name}`, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 11 }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: home.name })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
		        "button",
		        {
		          className: "dcm-icon-btn dcm-bell",
		          onClick: grantNotify,
		          title: t("notifyPerm"),
		          style: view === "timetable" ? { display: "none" } : void 0,
		          "data-on": notifyPerm === "granted" ? "1" : "0",
		          type: "button",
		          children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconBell, { size: 15, strokeWidth: 1.6 }),
		            notifyPerm !== "granted" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
		          ]
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		        "button",
		        {
		          className: "dcm-icon-btn",
		          onClick: locateCampus,
		          title: t("locate"),
		          type: "button",
		          style: view === "timetable" ? { display: "none" } : void 0,
		          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconTarget, { size: 15, strokeWidth: 1.6 })
		        }
		      ),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-seg", style: view === "timetable" ? { display: "none" } : void 0, children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-seg-thumb", style: { transform: mode === "3d" ? "translateX(38px)" : "translateX(0)" } }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", "data-on": mode === "2d" ? "1" : "0", onClick: () => switchMode("2d"), children: t("mode2d") }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", "data-on": mode === "3d" ? "1" : "0", onClick: () => switchMode("3d"), children: t("mode3d") })
		      ] })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-toolbar", style: view === "timetable" ? { display: "none" } : void 0, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("form", { className: "dcm-search", onSubmit: onSearchSubmit, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-suggest", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-field", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconSearch, { size: 14 }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		            "input",
		            {
		              className: "dcm-input",
		              value: query,
		              onChange: onQueryChange,
		              placeholder: t("searchPlaceholder"),
		              onKeyDown: (e) => {
		                if (e.key === "Enter") {
		                  e.preventDefault();
		                  doSearch();
		                }
		              }
		            }
		          ),
		          query && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		            "button",
		            {
		              type: "button",
		              className: "dcm-clear",
		              title: t("clearSearch"),
		              onClick: () => {
		                setQuery("");
		                setSuggestions([]);
		                setPendingPlace(null);
		              },
		              children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClose, { size: 13 })
		            }
		          )
		        ] }),
		        suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-suggest-list", children: suggestions.map((tip) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
		          "div",
		          {
		            className: "dcm-suggest-item",
		            onMouseDown: (e) => {
		              e.preventDefault();
		              setQuery(tip.name);
		              setSuggestions([]);
		              doSearch(tip.name);
		            },
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 13 }),
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-suggest-text", children: [
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-suggest-name", children: tip.name }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-suggest-addr", children: tip.address })
		              ] })
		            ]
		          },
		          tip.id || tip.name
		        )) })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-btn dcm-btn-primary", type: "submit", disabled: searching, children: searching ? t("parsing") : t("searchBtn") })
		    ] }) }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-body", style: view === "timetable" ? void 0 : { display: "none" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		      TimetableView,
		      {
		        t,
		        campus,
		        onGenerate: mergeClassMarkers,
		        onToast: showToast
		      }
		    ) }),
		    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-body", style: view === "timetable" ? { display: "none" } : void 0, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-map-wrap", "data-collapsed": sideOpen ? "0" : "1", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-map", ref: mapRef }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-skyfade" }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-vignette" }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-corner", "data-pos": "tl" }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-corner", "data-pos": "tr" }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-corner", "data-pos": "bl" }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-corner", "data-pos": "br" }),
		        ready && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MapHud, { map: mapInst, campus, t }),
		        amapState === "loading" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-loading", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-skeleton" }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: t("loading") })
		        ] }),
		        amapState === "failed" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-map-fail", children: mapError || t("mapError") }),
		        selectedMarker && !routeTarget && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-placecard", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-placecard-head", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-placecard-icon", "data-kind": selectedMarker.kind, children: selectedMarker.kind === "todo" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconCheck, { size: 13 }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClock, { size: 13 }) }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-placecard-name", children: selectedMarker.name }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-collapse-btn", onClick: () => setSelectedId(""), title: t("closeCard"), type: "button", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClose, { size: 12 }) })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-placecard-meta", children: [
		            selectedMarker.time ? `${dateLabel(selectedMarker.time.date)} ${fmtTime(selectedMarker.time.hour, selectedMarker.time.minute)}` : t("noDetail"),
		            selectedMarker.endTime ? `-${fmtTime(selectedMarker.endTime.hour, selectedMarker.endTime.minute)}` : "",
		            Array.isArray(selectedMarker.books) && selectedMarker.books.length ? ` · 📚 ${selectedMarker.books.join("、")}` : "",
		            selectedMarker.weather ? ` · ${selectedMarker.weather.text} ${selectedMarker.weather.tmin}~${selectedMarker.weather.tmax}℃` : "",
		            selectedMarker.detail ? ` · ${String(selectedMarker.detail).replace(/\n+/g, " · ")}` : ""
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-placecard-actions", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", onClick: () => startRoute(selectedMarker), type: "button", children: [
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconRoute, { size: 11 }),
		              t("route")
		            ] }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", onClick: () => startEdit(selectedMarker), type: "button", children: [
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconEdit, { size: 11 }),
		              t("edit")
		            ] }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", onClick: () => shareToSession(selectedMarker), type: "button", children: [
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconShare, { size: 11 }),
		              t("share")
		            ] })
		          ] })
		        ] }),
		        toast && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-toast", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-dot dcm-dot-home" }),
		          toast
		        ] }, toast),
		        sideOpen === false && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-expand-float", onClick: () => setSideOpen(true), title: t("expand"), type: "button", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPanel, { size: 13 }),
		          t("expand")
		        ] })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-side", "data-collapsed": sideOpen ? "0" : "1", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-side-head", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-side-title", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("markers") }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-count", children: markers.length })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-collapse-btn", onClick: () => setSideOpen(false), title: t("collapse"), type: "button", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClose, { size: 12 }) })
		        ] }),
		        pendingPlace && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-section dcm-section-accent", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-placecard-head", style: { marginBottom: "8px" }, children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-placecard-icon", "data-kind": "trip", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 13 }) }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-placecard-name", title: pendingPlace.name, children: pendingPlace.name })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-card-meta", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-meta-row", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 11 }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: pendingPlace.address })
		          ] }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-card-actions", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-btn", onClick: () => addMarker("todo"), type: "button", children: t("addTodo") }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-btn", onClick: () => addMarker("trip"), type: "button", children: t("addTrip") }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-chip", onClick: () => setAsHome(pendingPlace), type: "button", children: t("setHome") })
		          ] })
		        ] }),
		        routeTarget && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-section dcm-section-accent", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-section-title", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconRoute, { size: 13 }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("routeTitle") }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-spacer" }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-collapse-btn", onClick: clearRoute, title: t("routeClose"), type: "button", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClose, { size: 12 }) })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-card-meta", style: { marginBottom: "9px" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-meta-row", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 11 }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
		              home ? home.name : t("routeFromHome"),
		              " → ",
		              routeTarget.name
		            ] })
		          ] }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-route-seg", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-btn", "data-on": routeMode === "walk" ? "1" : "0", onClick: () => changeRouteMode("walk"), type: "button", children: t("walk") }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-btn", "data-on": routeMode === "drive" ? "1" : "0", onClick: () => changeRouteMode("drive"), type: "button", children: t("drive") }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-btn", "data-on": routeMode === "ride" ? "1" : "0", onClick: () => changeRouteMode("ride"), type: "button", children: t("ride") })
		          ] }),
		          routeSummary && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-route-sum", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: routeSummary.km }),
		              "km"
		            ] }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: routeSummary.min }),
		              "min"
		            ] })
		          ] }),
		          routeLoading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-empty", children: t("parsing") }) : routeSteps.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: routeSteps.slice(0, 12).map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-route-step", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-step-idx", children: i + 1 }),
		            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: s })
		          ] }, i)) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-empty", children: t("noRoute") })
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-tabs", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-tab", "data-on": tab === "all" ? "1" : "0", onClick: () => setTab("all"), type: "button", children: t("all") }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-tab", "data-on": tab === "todo" ? "1" : "0", onClick: () => setTab("todo"), type: "button", children: t("todoTab") }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-tab", "data-on": tab === "trip" ? "1" : "0", onClick: () => setTab("trip"), type: "button", children: t("tripTab") })
		        ] }),
		        visibleMarkers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-empty", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 26, strokeWidth: 1.2 }),
		          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { children: t("emptyMarkers") })
		        ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-list", children: visibleMarkers.map((mk) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
		          "div",
		          {
		            className: "dcm-card",
		            "data-kind": mk.kind,
		            "data-done": mk.done ? "1" : "0",
		            "data-active": selectedId === mk.id ? "1" : "0",
		            children: [
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-card-top", children: [
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-card-icon", children: mk.kind === "todo" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconCheck, { size: 12 }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClock, { size: 12 }) }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-card-name", onClick: () => flyToMarker(mk), children: mk.name }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dcm-badge", "data-kind": mk.kind, children: mk.kind === "todo" ? t("todoTab") : t("tripTab") })
		              ] }),
		              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-card-meta", children: [
		                mk.time && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-meta-row", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconClock, { size: 11 }),
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
		                    dateLabel(mk.time.date),
		                    " ",
		                    fmtTime(mk.time.hour, mk.time.minute)
		                  ] })
		                ] }),
		                mk.address && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-meta-row", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 11 }),
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: mk.address })
		                ] }),
		                Array.isArray(mk.books) && mk.books.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-meta-row dcm-wx", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
		                  "📚 ",
		                  t("bookLabel"),
		                  "：",
		                  mk.books.join("、")
		                ] }) }),
		                mk.weather && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dcm-meta-row dcm-wx", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
		                  mk.weather.icon || "",
		                  " ",
		                  t("wxLabel"),
		                  "：",
		                  mk.weather.text,
		                  " ",
		                  mk.weather.tmin,
		                  "~",
		                  mk.weather.tmax,
		                  "℃",
		                  mk.weather.pop != null ? ` · 降水 ${mk.weather.pop}%` : "",
		                  mk.weather.tip ? ` · ${mk.weather.tip}` : ""
		                ] }) }),
		                mk.detail && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-meta-row", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconEdit, { size: 11 }),
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: String(mk.detail).replace(/\n+/g, " · ") })
		                ] })
		              ] }),
		              editingId === mk.id ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-edit-row", children: [
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
		                  "input",
		                  {
		                    className: "dcm-edit-input",
		                    value: editText,
		                    onChange: (e) => setEditText(e.target.value),
		                    placeholder: t("detailPh"),
		                    autoFocus: true,
		                    onKeyDown: (e) => {
		                      if (e.key === "Enter") saveEdit();
		                    }
		                  }
		                ),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-chip", onClick: saveEdit, type: "button", children: t("save") }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-chip", onClick: () => setEditingId(null), type: "button", children: t("cancel") })
		              ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dcm-card-actions", children: [
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", onClick: () => flyToMarker(mk), type: "button", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconPin, { size: 10 }),
		                  t("placeLabel")
		                ] }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", onClick: () => startRoute(mk), type: "button", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconRoute, { size: 10 }),
		                  t("route")
		                ] }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", onClick: () => startEdit(mk), type: "button", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconEdit, { size: 10 }),
		                  t("edit")
		                ] }),
		                mk.time && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", "data-on": mk.notify ? "1" : "0", onClick: () => toggleNotify(mk.id), type: "button", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconBell, { size: 10 }),
		                  mk.notify ? t("notifyOn") : t("notifyOff")
		                ] }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip", onClick: () => shareToSession(mk), type: "button", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconShare, { size: 10 }),
		                  t("share")
		                ] }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { className: "dcm-chip", onClick: () => toggleDone(mk.id), type: "button", children: mk.done ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconUndo, { size: 10 }),
		                  t("undo")
		                ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconCheck, { size: 10 }),
		                  t("done")
		                ] }) }),
		                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { className: "dcm-chip dcm-chip-danger", onClick: () => removeMarker(mk.id), type: "button", children: [
		                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(IconTrash, { size: 10 }),
		                  t("delete")
		                ] })
		              ] })
		            ]
		          },
		          mk.id
		        )) })
		      ] })
		    ] })
		  ] });
		}
		function CampusMapIcon({ size = 16, active = false }) {
		  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
		    "svg",
		    {
		      width: size,
		      height: size,
		      viewBox: "0 0 24 24",
		      fill: "none",
		      stroke: "currentColor",
		      strokeWidth: "1.6",
		      strokeLinecap: "round",
		      strokeLinejoin: "round",
		      style: { opacity: active ? 1 : 0.72 },
		      children: [
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 3.6 3.6 5.8v14.6L9 18.2l6 2.2 5.4-2.2V3.6L15 5.8 9 3.6Z" }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9 3.6v14.6M15 5.8v14.6" }),
		        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "11", r: "1.9" })
		      ]
		    }
		  );
		}
		function apply(ctx) {
		  ctx.effect(() => ctx.locale.register(NS, T), "campus-map: dictionaries");
		  const t = ctx.locale.bind(NS);
		  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
		    name: "sidebar.panellist",
		    id: PANEL_ID,
		    order: 70,
		    label: () => t("panel"),
		    locale: NS
		  }, CampusMapIcon));
		  ctx.slots.inject("main", () => ctx.slots.register({
		    name: "main",
		    key: PANEL_ID,
		    locale: NS,
		    inject: () => ({ t, onShare: (mk) => ctx.uiWorkspace.startSession(void 0, { prompt: T.zh.sharePrompt(mk), whenDraftExists: "append" }) })
		  }, CampusMapPanel));
		}

		return module.exports;
	}
});
