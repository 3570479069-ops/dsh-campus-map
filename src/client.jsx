/**
 * 校园 3D 地图 —— 浏览器半（精细化视觉层）。
 *
 * 视觉约定：
 *   1) 底图跟随 DSH 明暗主题：深色 darkblue / 浅色 whitesmoke；
 *   2) 所有浮层（HUD / 图例 / 控件 / 标记 / 卡片）统一走本文件的 --dcm-* 变量；
 *   3) 不用 --dsw-alias-brand-primary 做填充（该 token 深色下接近白色，
 *      直接填充会出现“白底白字”的隐形按钮）。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CAMPUSES, matchPlace } from './places.js'
import { TimetableView } from './timetable-view.jsx'
import { remindSummary } from './timetable.js'

export const name = 'dsh-campus-map'
export const inject = ['slots', 'locale', 'uiWorkspace']

const PANEL_ID = 'campus-map'
const NS = 'campusMap'

const AMAP_PLUGINS = 'AMap.PlaceSearch,AMap.Driving,AMap.Walking,AMap.Riding'

const CONFIG_HINT = '未配置高德 Key：请在 ~/.dsh/storages/campus-map/amap.json 填入 { "key": "...", "security": "..." }，或设置环境变量 AMAP_JS_KEY / AMAP_SECURITY_JS_CODE 后重启 DSH'
const MARKER_API = '/campus-map/api/markers'
const AMAP_API = '/campus-map/api/amap'
const SETTINGS_API = '/campus-map/api/settings'
const TIMETABLE_API = '/campus-map/api/timetable'
const REMIND_ADVANCE_MIN = 10

const DEFAULT_CENTER = [121.120547, 37.652747]
const DEFAULT_ZOOM = 16

const STYLE_DARK = 'amap://styles/dark'
const STYLE_LIGHT = 'amap://styles/whitesmoke'

const T = {
  zh: {
    panel: '校园地图', title: '校园地图', subtitle: '搜索 · 2D/3D · 标记 · 路线',
    searchPlaceholder: '搜索地点，如「博学楼 早上八点上课」', searchBtn: '搜索',
    locate: '回到校园', mode2d: '2D', mode3d: '3D',
    addTodo: '待办', addTrip: '行程', markers: '标记', todoTab: '待办', tripTab: '行程', all: '全部',
    emptyMarkers: '还没有标记。搜索地点后点「待办 / 行程」即可记录。',
    delete: '删除', done: '完成', undo: '还原', loading: '地图加载中', mapError: '地图加载失败',
    noResult: '未找到相关地点', searchFailed: '操作失败', timeLabel: '时间', placeLabel: '定位',
    addSuccess: '已标记', confirmDelete: '删除这条标记？', parsing: '解析中',
    collapse: '收起标记栏', expand: '展开标记栏',
    setHome: '设为初始位置', homeSet: '已设为初始位置', home: '初始位置',
    campus: '校区', route: '路线', routeTitle: '路线指引', routeClose: '关闭',
    walk: '步行', drive: '驾车', ride: '骑行', from: '起点', to: '终点',
    share: '共享到会话', shared: '已发送到会话', notifyOn: '提醒开', notifyOff: '提醒关',
    edit: '备注', save: '保存', cancel: '取消', detailPh: '备注（可选）',
    notifyPerm: '提醒权限', notifyPermGranted: '已授权提醒', notifyPermDenied: '提醒被拒绝',
    remindToast: (name) => `提醒：${name}`,
    sharePrompt: (m) => `【校园地图标记】${m.kind === 'todo' ? '待办' : '行程'}：${m.name}${m.time ? `，时间 ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ''}${m.address ? `，地点 ${m.address}` : ''}${m.detail ? `。备注：${String(m.detail).replace(/\n+/g, ' · ')}` : ''}`,
    noRoute: '未找到路线', routeFromHome: '当前位置',
    zoomIn: '放大', zoomOut: '缩小', resetNorth: '正北', north: 'N',
    legendTodo: '待办', legendTrip: '行程', legendHome: '初始位置',
    clearSearch: '清空', closeCard: '关闭', noDetail: '未填写备注',
    mapTab: '地图', ttTab: '课表', ttLoading: '课表加载中…',
    ttTermStart: '开学日', ttDays: '生成天数', ttHint: '开学日填第 1 周的周一；「生成天数」决定往后展开多少天的上课行程。',
    ttImport: '导入课表', ttGenerate: '生成行程', ttGenerating: '生成中…',
    ttSaving: '保存中…', ttSaved: '已保存', ttSaveFailed: '保存失败',
    ttEmpty: '还没有课程。点「导入课表」粘贴教务系统课表，或手动添加。',
    ttNoCourse: '课表是空的，先导入课程', ttNeedTerm: '请先填写开学日（第 1 周周一）',
    ttNoResult: '这段时间没有排到课', ttGenerateFailed: '生成失败，请重试',
    ttImported: (n) => '已导入 ' + n + ' 门课',
    ttImportedMixed: (n, u) => '新增 ' + n + ' 门，更新 ' + u + ' 门',
    ttNoChange: (n) => n + ' 条行程已是最新（天气已刷新）',


    ttImportTitle: '导入课表',
    ttImportTip: '支持三种格式：① 每行一节课的文本；② .ics 日历内容；③ JSON。粘贴后点「解析预览」确认。',
    ttFillSample: '填入示例', ttParse: '解析预览', ttAddCourse: '添加课程', ttCourseName: '课程名称',
    ttRoom: '教室', ttTeacher: '教师', ttBooks: '教材', ttNoBooks: '未指定', ttNoRoom: '未填教室',
    ttBooksPh: '教材（顿号分隔，如：高等数学、习题册）',
    ttParityAll: '每周', ttParityOdd: '单周', ttParityEven: '双周',
    ttNeedName: '课程名不能为空', ttConfirmRemove: '删除这门课？',
    ttDropFile: '把 .ics / .txt / .json 拖到这里，或点一下选文件',
    ttFileTooBig: '文件超过 2 MB，请先裁剪',
    ttFileLoaded: (name) => '已读入 ' + name,
    ttFileFailed: '文件读取失败',

    wxLabel: '天气', bookLabel: '带书',
    ttGenerated: (a, b) => '已生成 ' + a + ' 条上课行程（共 ' + b + ' 条）',
    ttGeneratedWx: (a, b) => '已生成 ' + a + ' 条上课行程（共 ' + b + ' 条），备注含天气',
    ttParsed: (n, f) => '解析出 ' + n + ' 门课（格式：' + f + '）',
    ttApply: (n) => '导入这 ' + n + ' 门课',
    ttCount: (n) => '共 ' + n + ' 门课',
    ttMoreErrors: (n) => '还有 ' + n + ' 条问题…',
  },
  en: {
    panel: 'Campus Map', title: 'Campus Map', subtitle: 'Search · 2D/3D · Mark · Route',
    searchPlaceholder: 'Search a place', searchBtn: 'Search',
    locate: 'Campus', mode2d: '2D', mode3d: '3D',
    addTodo: 'Todo', addTrip: 'Trip', markers: 'Markers', todoTab: 'Todos', tripTab: 'Trips', all: 'All',
    emptyMarkers: 'No markers yet. Search a place, then tap Todo / Trip.',
    delete: 'Delete', done: 'Done', undo: 'Undo', loading: 'Loading map', mapError: 'Map failed to load',
    noResult: 'No place found', searchFailed: 'Failed', timeLabel: 'Time', placeLabel: 'Locate',
    addSuccess: 'Marked', confirmDelete: 'Delete this marker?', parsing: 'Parsing',
    collapse: 'Hide panel', expand: 'Show panel',
    setHome: 'Set as home', homeSet: 'Home set', home: 'Home',
    campus: 'Campus', route: 'Route', routeTitle: 'Route', routeClose: 'Close',
    walk: 'Walk', drive: 'Drive', ride: 'Ride', from: 'From', to: 'To',
    share: 'Share', shared: 'Sent', notifyOn: 'Notify on', notifyOff: 'Notify off',
    edit: 'Note', save: 'Save', cancel: 'Cancel', detailPh: 'Note (optional)',
    notifyPerm: 'Notify perm', notifyPermGranted: 'Granted', notifyPermDenied: 'Denied',
    remindToast: (name) => `Reminder: ${name}`,
    sharePrompt: (m) => `[Campus Map] ${m.kind === 'todo' ? 'Todo' : 'Trip'}: ${m.name}${m.time ? `, ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ''}${m.address ? `, at ${m.address}` : ''}${m.detail ? `. Note: ${String(m.detail).replace(/\n+/g, ' · ')}` : ''}`,
    noRoute: 'No route found', routeFromHome: 'Current location',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', resetNorth: 'North', north: 'N',
    legendTodo: 'Todo', legendTrip: 'Trip', legendHome: 'Home',
    clearSearch: 'Clear', closeCard: 'Close', noDetail: 'No note',
    mapTab: 'Map', ttTab: 'Classes', ttLoading: 'Loading timetable…',
    ttTermStart: 'Term start', ttDays: 'Days', ttHint: 'Term start = Monday of week 1. Days controls how far ahead trips are generated.',
    ttImport: 'Import', ttGenerate: 'Generate', ttGenerating: 'Generating…',
    ttSaving: 'Saving…', ttSaved: 'Saved', ttSaveFailed: 'Save failed',
    ttEmpty: 'No classes yet. Import a timetable or add one manually.',
    ttNoCourse: 'Timetable is empty', ttNeedTerm: 'Set the term start date first',
    ttNoResult: 'No classes in this range', ttGenerateFailed: 'Generation failed',
    ttImported: (n) => 'Imported ' + n + ' classes',
    ttImportedMixed: (n, u) => 'Added ' + n + ', updated ' + u + ' classes',
    ttNoChange: (n) => n + ' trips are already up to date',
    ttImportTitle: 'Import timetable',
    ttImportTip: 'Paste plain text (one class per line), .ics calendar content, or JSON. Preview before applying.',
    ttFillSample: 'Fill sample', ttParse: 'Preview', ttAddCourse: 'Add class', ttCourseName: 'Class name',
    ttRoom: 'Room', ttTeacher: 'Teacher', ttBooks: 'Books', ttNoBooks: 'not set', ttNoRoom: 'no room',
    ttBooksPh: 'Books (comma separated)',
    ttParityAll: 'Every week', ttParityOdd: 'Odd weeks', ttParityEven: 'Even weeks',
    ttNeedName: 'Class name is required', ttConfirmRemove: 'Delete this class?',
    ttDropFile: 'Drop a .ics / .txt / .json here, or click to pick a file',
    ttFileTooBig: 'File is larger than 2 MB',
    ttFileLoaded: (name) => 'Loaded ' + name,
    ttFileFailed: 'Failed to read the file',
    wxLabel: 'Weather', bookLabel: 'Books',
    ttGenerated: (a, b) => 'Created ' + a + ' class trips (' + b + ' total)',
    ttGeneratedWx: (a, b) => 'Created ' + a + ' class trips (' + b + ' total) with weather notes',
    ttParsed: (n, f) => 'Parsed ' + n + ' classes (' + f + ')',
    ttApply: (n) => 'Import ' + n + ' classes',
    ttCount: (n) => n + ' classes',
    ttMoreErrors: (n) => '…and ' + n + ' more issues',

  },
}

const CSS = `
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
`

function useStyles(id) {
  useEffect(() => {
    const el = document.createElement('style')
    el.setAttribute('data-plugin', id)
    el.textContent = CSS
    document.head.appendChild(el)
    return () => { el.remove() }
  }, [id])
}

/** 3D 视角的天空带统一压成面板底色，避免地图顶部出现一条突兀的渐变。 */
const SKY_DARK = 'rgba(13,16,23,1)'
const SKY_LIGHT = 'rgba(238,241,246,1)'

function applySky(map) {
  if (!map) return
  const color = readDark() ? SKY_DARK : SKY_LIGHT
  try { if (map.setSkyColor) map.setSkyColor(color) } catch { /* ignore */ }
  try { if (map.setSkyOpacity) map.setSkyOpacity(0) } catch { /* ignore */ }
}

/** DSH 明暗主题：body[data-ds-dark-theme]。 */
function readDark() {
  if (typeof document === 'undefined' || !document.body) return true
  return document.body.hasAttribute('data-ds-dark-theme')
}

function useDarkTheme() {
  const [dark, setDark] = useState(readDark)
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined
    const obs = new MutationObserver(() => setDark(readDark()))
    obs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
    return () => obs.disconnect()
  }, [])
  return dark
}

function loadAmapScript() {
  if (window.__amapPromise) return window.__amapPromise
  window.__amapPromise = new Promise(async (resolve, reject) => {
    if (window.AMap) { resolve(window.AMap); return }
    let cfg = null
    try { cfg = await (await fetch(AMAP_API)).json() } catch { cfg = null }
    const key = cfg && cfg.key ? String(cfg.key) : ''
    const security = cfg && cfg.security ? String(cfg.security) : ''
    if (!key || !security) { reject(new Error(CONFIG_HINT)); return }
    window._AMapSecurityConfig = { securityJsCode: security }
    const script = document.createElement('script')
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(key)}&plugin=${encodeURIComponent(AMAP_PLUGINS)}`
    script.async = true
    script.onload = () => { if (window.AMap) resolve(window.AMap); else reject(new Error('SDK 未定义 AMap')) }
    script.onerror = () => reject(new Error('高德地图 SDK 加载失败'))
    document.head.appendChild(script)
  })
  return window.__amapPromise
}

function parseTimeHint(text) {
  let m = text.match(/(\d{1,2})[:：](\d{2})/)
  if (m) return { hour: Number(m[1]), minute: Number(m[2]), dayOffset: 0 }
  m = text.match(/(凌晨|早上|上午|中午|下午|晚上|傍晚)?\s*(\d{1,2})点(半|一刻|三刻)?/)
  if (m) {
    let minute = 0
    if (m[3] === '半') minute = 30
    else if (m[3] === '一刻') minute = 15
    else if (m[3] === '三刻') minute = 45
    let hour = Number(m[2]); const tag = m[1] || ''
    if (tag === '下午' || tag === '晚上' || tag === '傍晚') hour = (hour % 12) + 12
    else if (tag === '中午') hour = hour < 3 ? hour + 12 : hour
    else if (tag === '凌晨') hour = hour % 12
    return { hour, minute, dayOffset: 0 }
  }
  if (/(明天|明日)/.test(text)) return { hour: 8, minute: 0, dayOffset: 1 }
  if (/后天/.test(text)) return { hour: 8, minute: 0, dayOffset: 2 }
  return null
}

function stripTimePhrase(text) {
  return text
    .replace(/(凌晨|早上|上午|中午|下午|晚上|傍晚)?\s*\d{1,2}[:：]\d{2}/g, ' ')
    .replace(/(凌晨|早上|上午|中午|下午|晚上|傍晚)?\s*\d{1,2}点(半|一刻|三刻)?/g, ' ')
    .replace(/(明天|明日|后天)/g, ' ').replace(/\s+/g, ' ').trim()
}

function absDate(dayOffset) {
  const d = new Date(); d.setDate(d.getDate() + (dayOffset || 0))
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function todayStr() { return absDate(0) }
function dateLabel(dateStr) {
  if (!dateStr) return ''
  if (dateStr === todayStr()) return '今天'
  if (dateStr === absDate(1)) return '明天'
  if (dateStr === absDate(2)) return '后天'
  const parts = dateStr.split('-')
  return `${Number(parts[1])}月${Number(parts[2])}日`
}
function fmtTime(hour, minute) { return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}` }

function requestNotifyPerm() {
  try {
    if (!('Notification' in window)) return Promise.resolve('unsupported')
    if (window.Notification.permission === 'granted') return Promise.resolve('granted')
    if (window.Notification.permission === 'denied') return Promise.resolve('denied')
    return window.Notification.requestPermission()
  } catch { return Promise.resolve('unsupported') }
}

/* ── 图标（内联 SVG，统一 1.7 描边） ───────────────── */
function Svg({ size = 14, children, strokeWidth = 1.7 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
  )
}
const IconMap = (p) => <Svg {...p}><path d="M9 4 3.8 6v14L9 18l6 2 5.2-2V4L15 6 9 4Z" /><path d="M9 4v14M15 6v14" /></Svg>
const IconSearch = (p) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></Svg>
const IconClose = (p) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>
const IconPin = (p) => <Svg {...p}><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></Svg>
const IconClock = (p) => <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 1.8" /></Svg>
const IconRoute = (p) => <Svg {...p}><circle cx="6" cy="18" r="2.4" /><circle cx="18" cy="6" r="2.4" /><path d="M8.4 18h5.1a3 3 0 0 0 0-6H10a3 3 0 0 1 0-6h5.6" /></Svg>
const IconEdit = (p) => <Svg {...p}><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z" /><path d="M14.5 5.5l3 3" /></Svg>
const IconShare = (p) => <Svg {...p}><path d="M12 15V4m0 0L8 8m4-4 4 4" /><path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></Svg>
const IconCheck = (p) => <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7" /></Svg>
const IconUndo = (p) => <Svg {...p}><path d="M4 9h10a5 5 0 0 1 0 10H9" /><path d="m8 5-4 4 4 4" /></Svg>
const IconTrash = (p) => <Svg {...p}><path d="M4 7h16M10 4h4M6 7l1 13h10l1-13" /></Svg>
const IconBell = (p) => <Svg {...p}><path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7Z" /><path d="M10.5 20a2 2 0 0 0 3 0" /></Svg>
const IconPlus = (p) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
const IconMinus = (p) => <Svg {...p}><path d="M5 12h14" /></Svg>
const IconTarget = (p) => <Svg {...p}><circle cx="12" cy="12" r="7.5" /><circle cx="12" cy="12" r="2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></Svg>
const IconPanel = (p) => <Svg {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="3" /><path d="M14.5 4.5v15" /></Svg>

/* ── 地图标记 HTML ─────────────────────────────────── */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function pinHtml(mk, active) {
  const kind = mk.kind === 'todo' ? 'todo' : 'trip'
  const uid = String(mk.id || Math.random()).replace(/[^a-zA-Z0-9]/g, '')
  const grad = 'dcmG' + uid
  const stops = kind === 'todo' ? ['#ffc46e', '#ef8a1c'] : ['#7dc2ff', '#2f7ce0']
  const glyph = kind === 'todo'
    ? '<path d="M18.4 23.6l3.7 3.7 7.4-7.6" stroke="#9a5300" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
    : '<circle cx="23" cy="23" r="5.6" fill="none" stroke="#1a5aa6" stroke-width="3.1"/><path d="M23 14.6V18M23 28v3.4M14.6 23H18M28 23h3.4" stroke="#1a5aa6" stroke-width="3.1" stroke-linecap="round"/>'
  const cls = ['dcm-pin', `dcm-pin-${kind}`]
  if (active) cls.push('dcm-pin-active')
  if (mk.done) cls.push('dcm-pin-done')
  return '<div class="dcm-pin-anchor"><div class="' + cls.join(' ') + '" data-hover="0">'
    + '<svg class="dcm-pin-shape" width="36" height="46" viewBox="0 0 46 58" aria-hidden="true">'
    + `<defs><linearGradient id="${grad}" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]}"/>`
    + '</linearGradient></defs>'
    + `<path d="M23 2.6C34.6 2.6 44 11.8 44 23.2c0 14.6-16.2 26.6-21 33.4-4.8-6.8-21-18.8-21-33.4C2 11.8 11.4 2.6 23 2.6Z"`
    + ` fill="url(#${grad})" stroke="rgba(8,12,20,.32)" stroke-width="1.6"/>`
    + '<circle cx="23" cy="23" r="10.2" fill="#fff" fill-opacity=".95"/>'
    + `<g>${glyph}</g>`
    + '</svg>'
    + '<span class="dcm-pin-halo"></span>'
    + `<span class="dcm-pin-label">${esc(mk.name)}</span>`
    + '</div></div>'
}

function homeHtml() {
  return '<div class="dcm-pin-anchor"><div class="dcm-home-pin">'
    + '<span class="dcm-home-ring"></span><span class="dcm-home-core"></span>'
    + '</div></div>'
}

/* ── 地图 HUD／控件（独立组件，避免坐标刷新带动整面板重渲染） ── */
function MapHud({ map, campus, t }) {
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [rotation, setRotation] = useState(0)
  const [coord, setCoord] = useState(null)

  useEffect(() => {
    if (!map) return
    const syncZoom = () => { try { const z = map.getZoom(); if (Number.isFinite(z)) setZoom(Math.round(z * 10) / 10) } catch { /* ignore */ } }
    const syncRot = () => { try { setRotation(Math.round(map.getRotation() || 0)) } catch { /* ignore */ } }
    const onMove = (ev) => { try { if (ev && ev.lnglat) setCoord([ev.lnglat.getLng(), ev.lnglat.getLat()]) } catch { /* ignore */ } }
    const onLeave = () => setCoord(null)
    syncZoom(); syncRot()
    map.on('zoomchange', syncZoom); map.on('zoomend', syncZoom)
    map.on('rotatechange', syncRot); map.on('rotateend', syncRot); map.on('moveend', syncRot)
    map.on('mousemove', onMove)
    return () => {
      try {
        map.off('zoomchange', syncZoom); map.off('zoomend', syncZoom)
        map.off('rotatechange', syncRot); map.off('rotateend', syncRot); map.off('moveend', syncRot)
        map.off('mousemove', onMove)
      } catch { /* ignore */ }
    }
  }, [map])

  const nudgeZoom = (d) => {
    if (!map) return
    try { map.setZoom(Math.min(20, Math.max(4, map.getZoom() + d))) } catch { /* ignore */ }
  }
  const resetNorth = () => { if (!map) return; try { map.setRotation(0) } catch { /* ignore */ } }

  const lng = coord ? coord[0] : (campus ? campus.center[0] : DEFAULT_CENTER[0])
  const lat = coord ? coord[1] : (campus ? campus.center[1] : DEFAULT_CENTER[1])
  const readout = `E ${lng.toFixed(5)}   N ${lat.toFixed(5)}`

  return (
    <>
      <div className="dcm-hud">
        <div className="dcm-hud-card">
          <span className="dcm-hud-pulse" />
          <div>
            <div className="dcm-hud-name">{campus ? campus.name : t('title')}</div>
            <div className="dcm-hud-meta">{readout}  ·  Z{zoom.toFixed(1)}</div>
          </div>
        </div>
      </div>

      <div className="dcm-legend">
        <span className="dcm-legend-item"><i className="dcm-dot dcm-dot-todo" />{t('legendTodo')}</span>
        <span className="dcm-legend-item"><i className="dcm-dot dcm-dot-trip" />{t('legendTrip')}</span>
        <span className="dcm-legend-item"><i className="dcm-dot dcm-dot-home" />{t('legendHome')}</span>
      </div>

      <div className="dcm-ctl">
        <button className="dcm-compass" onClick={resetNorth} title={t('resetNorth')} type="button">
          <span className="dcm-compass-n">{t('north')}</span>
          <span className="dcm-compass-needle" style={{ transform: `rotate(${-rotation}deg)` }} />
        </button>
        <div className="dcm-ctl-group">
          <button className="dcm-ctl-btn" onClick={() => nudgeZoom(1)} title={t('zoomIn')} type="button"><IconPlus size={14} /></button>
          <button className="dcm-ctl-btn" onClick={() => nudgeZoom(-1)} title={t('zoomOut')} type="button"><IconMinus size={14} /></button>
        </div>
      </div>
    </>
  )
}

/* ── 主面板 ─────────────────────────────────────────── */
function CampusMapPanel({ t, onShare }) {
  useStyles(PANEL_ID)
  const dark = useDarkTheme()
  const [amapState, setAmapState] = useState('loading')
  const [mapError, setMapError] = useState('')
  const [mode, setMode] = useState('3d')
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [searching, setSearching] = useState(false)
  const [markers, setMarkers] = useState([])
  const [tab, setTab] = useState('all')
  const [pendingPlace, setPendingPlace] = useState(null)
  const [toast, setToast] = useState('')
  const [sideOpen, setSideOpen] = useState(true)
  const [home, setHome] = useState(null)
  const [campusId, setCampusId] = useState(CAMPUSES[0] ? CAMPUSES[0].id : '')
  const [notifyPerm, setNotifyPerm] = useState('default')
  const [routeTarget, setRouteTarget] = useState(null)
  const [routeMode, setRouteMode] = useState('walk')
  const [routeSteps, setRouteSteps] = useState([])
  const [routeSummary, setRouteSummary] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [mapInst, setMapInst] = useState(null)
  const [ready, setReady] = useState(false)
  const [view, setView] = useState('map')

  const mapRef = useRef(null)
  const amapRef = useRef(null)
  const placeSearchRef = useRef(null)
  const markerLayerRef = useRef([])
  const homeMarkerRef = useRef(null)
  const routeRef = useRef(null)
  const routeExtraRef = useRef([])
  const remindTimerRef = useRef(null)
  const toastTimerRef = useRef(null)

  const campus = useMemo(() => CAMPUSES.find(x => x.id === campusId) || CAMPUSES[0], [campusId])

  const showToast = useCallback((msg) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3200)
  }, [])

  useEffect(() => () => { if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current) }, [])

  useEffect(() => {
    let disposed = false
    loadAmapScript().then((AMap) => {
      if (disposed || !mapRef.current) return
      const map = new AMap.Map(mapRef.current, {
        center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM, viewMode: '3D', pitch: 38, rotation: 0,
        mapStyle: readDark() ? STYLE_DARK : STYLE_LIGHT,
        showBuildingBlock: true, showLabel: true, showSky: false, skyColor: 'transparent',
        features: ['bg', 'road', 'building', 'point'], zooms: [4, 20], resizeEnable: true,
      })
      amapRef.current = map
      applySky(map)
      placeSearchRef.current = new AMap.PlaceSearch({ pageSize: 10, pageIndex: 1, citylimit: false, extensions: 'base' })
      map.on('click', () => setSelectedId(''))
      setAmapState('ready')
      setMapInst(map)
      window.setTimeout(() => {
        setReady(true)
        try { map.resize() } catch { /* ignore */ }
      }, 420)
    }).catch((error) => { if (!disposed) { setMapError(String(error && error.message ? error.message : error)); setAmapState('failed') } })
    return () => {
      disposed = true
      if (amapRef.current) { try { amapRef.current.destroy() } catch { /* ignore */ } amapRef.current = null }
      setMapInst(null)
    }
  }, [])

  /* 主题跟随 */
  useEffect(() => {
    const map = amapRef.current
    if (!map || amapState !== 'ready') return
    try { map.setMapStyle(dark ? STYLE_DARK : STYLE_LIGHT) } catch { /* ignore */ }
    applySky(map)
  }, [dark, amapState])

  useEffect(() => {
    if ('Notification' in window) setNotifyPerm(window.Notification.permission)
  }, [])

  useEffect(() => {
    const map = amapRef.current
    if (!map) return
    const timer = window.setTimeout(() => { try { map.resize() } catch { /* ignore */ } }, 240)
    return () => window.clearTimeout(timer)
  }, [sideOpen, view])

  const loadMarkers = useCallback(async () => {
    try { const d = await (await fetch(MARKER_API)).json(); if (d && Array.isArray(d.markers)) setMarkers(d.markers) } catch { /* ignore */ }
  }, [])
  const loadSettings = useCallback(async () => {
    try { const d = await (await fetch(SETTINGS_API)).json(); if (d && d.home) setHome(d.home) } catch { /* ignore */ }
  }, [])
  useEffect(() => { loadMarkers(); loadSettings() }, [loadMarkers, loadSettings])

  const flyTo = useCallback((lng, lat, zoom) => {
    const map = amapRef.current; if (!map) return
    try { map.setZoomAndCenter(zoom || 17, [lng, lat], false, 700) } catch { map.setCenter([lng, lat]); map.setZoom(zoom || 17) }
  }, [])

  useEffect(() => {
    const map = amapRef.current
    if (!map || amapState !== 'ready') return
    const c = CAMPUSES.find(x => x.id === campusId)
    const center = home ? [home.lng, home.lat] : (c ? c.center : DEFAULT_CENTER)
    const z = home ? 17 : (c ? c.zoom : DEFAULT_ZOOM)
    try { map.setZoomAndCenter(z, center, false, 700) } catch { map.setCenter(center); map.setZoom(z) }
  }, [home, campusId, amapState])

  const persistMarkers = useCallback(async (next) => {
    setMarkers(next)
    try { await fetch(MARKER_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ markers: next }) }) } catch { /* ignore */ }
  }, [])
  const persistSettings = useCallback(async (patch) => {
    try { await fetch(SETTINGS_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch) }) } catch { /* ignore */ }
  }, [])

  /* 标记渲染 */
  useEffect(() => {
    const AMap = window.AMap; const map = amapRef.current
    if (!map || !AMap || amapState !== 'ready') return
    markerLayerRef.current.forEach(m => { try { m.marker.remove() } catch { /* ignore */ } })
    markerLayerRef.current = []
    markers.forEach((mk, i) => {
      const lng = Number(mk.lng), lat = Number(mk.lat)
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return
      const marker = new AMap.Marker({
        position: [lng, lat], title: mk.name, content: pinHtml(mk, false),
        zIndex: 100 + i, offset: new AMap.Pixel(0, 0),
      })
      marker.on('click', (e) => {
        try { if (e && e.originEvent && e.originEvent.stopPropagation) e.originEvent.stopPropagation() } catch { /* ignore */ }
        setSelectedId(mk.id)
      })
      marker.setMap(map)
      markerLayerRef.current.push({ id: mk.id, marker, mk })
    })
  }, [markers, amapState])

  /* 选中态：只换内容，不重建标记 */
  useEffect(() => {
    markerLayerRef.current.forEach(({ id, marker, mk }) => {
      try { marker.setContent(pinHtml(mk, id === selectedId)) } catch { /* ignore */ }
    })
  }, [selectedId, markers])

  /* 初始位置标记 */
  useEffect(() => {
    const AMap = window.AMap; const map = amapRef.current
    if (!map || !AMap || amapState !== 'ready') return
    if (homeMarkerRef.current) { try { homeMarkerRef.current.remove() } catch { /* ignore */ } homeMarkerRef.current = null }
    if (!home) return
    const marker = new AMap.Marker({ position: [home.lng, home.lat], content: homeHtml(), zIndex: 60, offset: new AMap.Pixel(0, 0) })
    marker.setMap(map)
    homeMarkerRef.current = marker
  }, [home, amapState])

  const switchMode = useCallback((next) => {
    const map = amapRef.current; setMode(next)
    if (!map) return
    if (next === '3d') { map.setViewMode('3D'); map.setPitch(38) }
    else { map.setViewMode('2D'); map.setPitch(0); map.setRotation(0) }
  }, [])

  const locateCampus = useCallback(() => {
    const map = amapRef.current; if (!map) return
    const c = CAMPUSES.find(x => x.id === campusId)
    const center = home ? [home.lng, home.lat] : (c ? c.center : DEFAULT_CENTER)
    const z = home ? 17 : (c ? c.zoom : DEFAULT_ZOOM)
    try { map.setZoomAndCenter(z, center, false, 600) } catch { map.setCenter(center); map.setZoom(z) }
  }, [home, campusId])

  const onCampusChange = useCallback((e) => {
    const id = e.target.value; setCampusId(id)
    const c = CAMPUSES.find(x => x.id === id)
    if (c) flyTo(c.center[0], c.center[1], c.zoom)
  }, [flyTo])

  const setAsHome = useCallback(async (place) => {
    const h = { lng: place.lng, lat: place.lat, name: place.name }
    setHome(h)
    await persistSettings({ version: 1, home: h })
    showToast(`${t('homeSet')}：${place.name}`)
  }, [persistSettings, showToast, t])

  const runSuggest = useCallback((text) => {
    const AMap = window.AMap
    if (!AMap || !text.trim()) { setSuggestions([]); return }
    const ps = placeSearchRef.current
    if (!ps) return
    ps.search(text, (status, result) => {
      if (status === 'complete' && result.poiList && result.poiList.pois) {
        setSuggestions(result.poiList.pois.slice(0, 8).map(poi => ({ id: poi.id, name: poi.name, address: poi.address || '', location: poi.location })))
      } else setSuggestions([])
    })
  }, [])

  const onQueryChange = useCallback((e) => {
    const v = e.target.value; setQuery(v)
    window.clearTimeout(window.__suggestTimer)
    window.__suggestTimer = window.setTimeout(() => runSuggest(v), 300)
  }, [runSuggest])

  const doSearch = useCallback(async (text) => {
    const q = (text !== undefined ? text : query).trim()
    if (!q) return
    setSearching(true); setSuggestions([])
    const ps = placeSearchRef.current
    const timeHint = parseTimeHint(q)
    const placeQuery = stripTimePhrase(q) || q
    const local = matchPlace(placeQuery)
    if (local) {
      const place = { name: local.name, address: local.name, lng: local.lng, lat: local.lat }
      setPendingPlace(place); setSelectedId('')
      flyTo(local.lng, local.lat, 17)
      const timeStr = timeHint ? ` · ${dateLabel(absDate(timeHint.dayOffset))} ${fmtTime(timeHint.hour, timeHint.minute)}` : ''
      showToast(`${t('placeLabel')}：${place.name}${timeStr}`)
      setSearching(false)
      return
    }
    if (!ps) { showToast(t('searchFailed')); setSearching(false); return }
    ps.search(placeQuery, (status, result) => {
      setSearching(false)
      if (status === 'complete' && result.poiList && result.poiList.pois && result.poiList.pois.length) {
        const poi = result.poiList.pois[0]
        const lng = poi.location.getLng ? poi.location.getLng() : poi.location.lng
        const lat = poi.location.getLat ? poi.location.getLat() : poi.location.lat
        const place = { name: poi.name, address: poi.address || [poi.pname, poi.cityname, poi.adname].filter(Boolean).join(''), lng, lat }
        setPendingPlace(place); setSelectedId('')
        flyTo(lng, lat, 17)
        const timeStr = timeHint ? ` · ${dateLabel(absDate(timeHint.dayOffset))} ${fmtTime(timeHint.hour, timeHint.minute)}` : ''
        showToast(`${t('placeLabel')}：${place.name}${timeStr}`)
      } else showToast(t('noResult'))
    })
  }, [query, t, showToast, flyTo])

  const onSearchSubmit = useCallback((e) => { if (e && e.preventDefault) e.preventDefault(); doSearch() }, [doSearch])

  /**
   * 接住课表视图生成的行程：按 id 幂等合并，已存在的更新（补上最新天气），
   * 已手动删掉的课不会再被塞回来——除非用户重新点一次「生成行程」。
   */
  const mergeClassMarkers = useCallback(async (incoming) => {
    const byId = new Map(markers.map(m => [m.id, m]))
    let added = 0
    for (const mk of incoming) {
      const old = byId.get(mk.id)
      if (old) {
        byId.set(mk.id, { ...old, ...mk, done: old.done, notify: old.notify, notifiedKey: old.notifiedKey })
      } else {
        byId.set(mk.id, mk)
        added += 1
      }
    }
    const next = Array.from(byId.values())
    await persistMarkers(next)
    return { added, total: incoming.length }
  }, [markers, persistMarkers])

  const addMarker = useCallback(async (kind) => {
    if (!pendingPlace) { showToast(t('noResult')); return }
    const timeHint = parseTimeHint(query)
    const marker = {
      id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind, name: pendingPlace.name, address: pendingPlace.address || '',
      lng: pendingPlace.lng, lat: pendingPlace.lat,
      time: timeHint ? { hour: timeHint.hour, minute: timeHint.minute, date: absDate(timeHint.dayOffset) } : null,
      detail: '', done: false, notify: !!timeHint, notifiedKey: '', createdAt: Date.now(),
    }
    await persistMarkers([marker, ...markers])
    showToast(t('addSuccess'))
    setPendingPlace(null)
    setTab('all')
  }, [pendingPlace, query, markers, persistMarkers, t, showToast])

  const toggleDone = useCallback(async (id) => {
    await persistMarkers(markers.map(m => m.id === id ? { ...m, done: !m.done } : m))
  }, [markers, persistMarkers])

  const toggleNotify = useCallback(async (id) => {
    await persistMarkers(markers.map(m => m.id === id ? { ...m, notify: !m.notify } : m))
  }, [markers, persistMarkers])

  const removeMarker = useCallback(async (id) => {
    if (!window.confirm(t('confirmDelete'))) return
    await persistMarkers(markers.filter(m => m.id !== id))
    if (selectedId === id) setSelectedId('')
  }, [markers, persistMarkers, t, selectedId])

  const flyToMarker = useCallback((mk) => {
    flyTo(Number(mk.lng), Number(mk.lat), 17)
    setSelectedId(mk.id)
  }, [flyTo])

  const startEdit = useCallback((mk) => { setEditingId(mk.id); setEditText(mk.detail || '') }, [])
  const saveEdit = useCallback(async () => {
    if (!editingId) return
    await persistMarkers(markers.map(m => m.id === editingId ? { ...m, detail: editText } : m))
    setEditingId(null); setEditText('')
  }, [editingId, editText, markers, persistMarkers])

  const shareToSession = useCallback(async (mk) => {
    if (onShare) { onShare(mk); showToast(t('shared')) } else showToast(t('searchFailed'))
  }, [onShare, t, showToast])

  const clearRoute = useCallback(() => {
    if (routeRef.current) { try { routeRef.current.clear() } catch { /* ignore */ } routeRef.current = null }
    routeExtraRef.current.forEach(m => { try { m.remove() } catch { /* ignore */ } })
    routeExtraRef.current = []
    setRouteSteps([]); setRouteSummary(null); setRouteTarget(null)
  }, [])

  const doRoute = useCallback((mk, m) => {
    const map = amapRef.current; const AMap = window.AMap
    if (!map || !AMap) return
    if (routeRef.current) { try { routeRef.current.clear() } catch { /* ignore */ } }
    routeExtraRef.current.forEach(x => { try { x.remove() } catch { /* ignore */ } })
    routeExtraRef.current = []
    const c = CAMPUSES.find(x => x.id === campusId)
    const from = home ? [home.lng, home.lat] : (c ? c.center : DEFAULT_CENTER)
    const to = [Number(mk.lng), Number(mk.lat)]
    setRouteLoading(true); setRouteSteps([]); setRouteSummary(null)
    let inst
    if (m === 'drive') inst = new AMap.Driving({ map, hideMarkers: true })
    else if (m === 'ride') inst = new AMap.Riding({ map, hideMarkers: true })
    else inst = new AMap.Walking({ map, hideMarkers: true })
    routeRef.current = inst
    inst.search(from, to, (status, result) => {
      setRouteLoading(false)
      if (status === 'complete' && result.routes && result.routes.length) {
        const route = result.routes[0]
        setRouteSteps((route.steps || []).map(s => s.instruction || s.text || '').filter(Boolean))
        if (Number.isFinite(route.distance)) {
          const km = route.distance < 1000 ? (route.distance / 1000).toFixed(2) : (route.distance / 1000).toFixed(1)
          setRouteSummary({ km, min: Math.max(1, Math.round((route.time || 0) / 60)) })
        }
        try {
          const s = new AMap.Marker({ position: from, content: homeHtml(), zIndex: 210, offset: new AMap.Pixel(0, 0) })
          s.setMap(map); routeExtraRef.current.push(s)
          const e = new AMap.Marker({ position: to, content: pinHtml({ ...mk, done: false }, false), zIndex: 211, offset: new AMap.Pixel(0, 0) })
          e.setMap(map); routeExtraRef.current.push(e)
          map.setFitView([s, e], false, [70, 70, 70, 70], 17)
        } catch { /* ignore */ }
      } else { setRouteSteps([]); showToast(t('noRoute')) }
    })
  }, [home, campusId, showToast, t])

  const startRoute = useCallback((mk) => {
    setRouteTarget(mk)
    doRoute(mk, routeMode)
  }, [routeMode, doRoute])

  const changeRouteMode = useCallback((m) => {
    setRouteMode(m)
    if (routeTarget) doRoute(routeTarget, m)
  }, [routeTarget, doRoute])

  useEffect(() => {
    const check = () => {
      const now = new Date()
      for (const mk of markers) {
        if (!mk.notify || mk.done || !mk.time || !mk.time.date) continue
        const [y, mo, d] = mk.time.date.split('-').map(Number)
        const target = new Date(y, mo - 1, d, mk.time.hour, mk.time.minute, 0)
        const remindAt = target.getTime() - REMIND_ADVANCE_MIN * 60000
        const key = `${mk.time.date}-${mk.time.hour}-${mk.time.minute}`
        if (now.getTime() >= remindAt && now.getTime() < target.getTime() + 10 * 60000 && mk.notifiedKey !== key) {
          const summary = remindSummary(mk)
          showToast(`${t.remindToast(mk.name)}${summary ? ' · ' + summary : ''}`)
          if ('Notification' in window && window.Notification.permission === 'granted') {
            try {
              const body = [`${fmtTime(mk.time.hour, mk.time.minute)} ${mk.name}`]
                .concat(summary ? [summary] : [])
                .concat(mk.detail ? [String(mk.detail).replace(/\n+/g, ' · ')] : [])
                .join('\n')
              new window.Notification(mk.source === 'timetable' ? '上课提醒' : '校园地图提醒', { body })
            } catch { /* ignore */ }
          }
          persistMarkers(markers.map(x => x.id === mk.id ? { ...x, notifiedKey: key } : x))
        }
      }
    }
    remindTimerRef.current = window.setInterval(check, 20000)
    check()
    return () => { if (remindTimerRef.current) window.clearInterval(remindTimerRef.current) }
  }, [markers, persistMarkers, showToast, t])

  const grantNotify = useCallback(async () => {
    const r = await requestNotifyPerm()
    if (r === 'granted') { setNotifyPerm('granted'); showToast(t('notifyPermGranted')) }
    else if (r === 'denied') { setNotifyPerm('denied'); showToast(t('notifyPermDenied')) }
  }, [showToast, t])

  const visibleMarkers = useMemo(() => tab === 'all' ? markers : markers.filter(m => m.kind === tab), [markers, tab])
  const selectedMarker = useMemo(() => markers.find(m => m.id === selectedId) || null, [markers, selectedId])

  return (
    <div className="dcm-root">
      <div className="dcm-head">
        <div className="dcm-brand">
          <span className="dcm-brand-mark"><IconMap size={15} strokeWidth={1.6} /></span>
          <div className="dcm-brand-text">
            <div className="dcm-title">{t('title')}</div>
            <div className="dcm-sub">{t('subtitle')}</div>
          </div>
        </div>
        <div className="dcm-maintab">
          <button type="button" data-on={view === 'map' ? '1' : '0'} onClick={() => setView('map')}>{t('mapTab')}</button>
          <button type="button" data-on={view === 'timetable' ? '1' : '0'} onClick={() => setView('timetable')}>{t('ttTab')}</button>
        </div>
        <select className="dcm-select" value={campusId} onChange={onCampusChange} title={t('campus')}
          style={view === 'timetable' ? { display: 'none' } : undefined}>
          {CAMPUSES.map(c => <option key={c.id} value={c.id}>{c.short}</option>)}
        </select>
        <div className="dcm-spacer" />
        {home && view === 'map' && (
          <span className="dcm-home-chip" title={`${t('home')}：${home.name}`}>
            <IconPin size={11} /><span>{home.name}</span>
          </span>
        )}
        <button className="dcm-icon-btn dcm-bell" onClick={grantNotify} title={t('notifyPerm')}
          style={view === 'timetable' ? { display: 'none' } : undefined}
          data-on={notifyPerm === 'granted' ? '1' : '0'} type="button">
          <IconBell size={15} strokeWidth={1.6} />
          {notifyPerm !== 'granted' && <i />}
        </button>
        <button className="dcm-icon-btn" onClick={locateCampus} title={t('locate')} type="button"
          style={view === 'timetable' ? { display: 'none' } : undefined}>
          <IconTarget size={15} strokeWidth={1.6} />
        </button>
        <div className="dcm-seg" style={view === 'timetable' ? { display: 'none' } : undefined}>
          <span className="dcm-seg-thumb" style={{ transform: mode === '3d' ? 'translateX(38px)' : 'translateX(0)' }} />
          <button type="button" data-on={mode === '2d' ? '1' : '0'} onClick={() => switchMode('2d')}>{t('mode2d')}</button>
          <button type="button" data-on={mode === '3d' ? '1' : '0'} onClick={() => switchMode('3d')}>{t('mode3d')}</button>
        </div>
      </div>

      <div className="dcm-toolbar" style={view === 'timetable' ? { display: 'none' } : undefined}>
        <form className="dcm-search" onSubmit={onSearchSubmit}>
          <div className="dcm-suggest">
            <div className="dcm-field">
              <IconSearch size={14} />
              <input className="dcm-input" value={query} onChange={onQueryChange} placeholder={t('searchPlaceholder')}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); doSearch() } }} />
              {query && (
                <button type="button" className="dcm-clear" title={t('clearSearch')}
                  onClick={() => { setQuery(''); setSuggestions([]); setPendingPlace(null) }}>
                  <IconClose size={13} />
                </button>
              )}
            </div>
            {suggestions.length > 0 && (
              <div className="dcm-suggest-list">
                {suggestions.map(tip => (
                  <div key={tip.id || tip.name} className="dcm-suggest-item"
                    onMouseDown={(e) => { e.preventDefault(); setQuery(tip.name); setSuggestions([]); doSearch(tip.name) }}>
                    <IconPin size={13} />
                    <div className="dcm-suggest-text">
                      <div className="dcm-suggest-name">{tip.name}</div>
                      <div className="dcm-suggest-addr">{tip.address}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="dcm-btn dcm-btn-primary" type="submit" disabled={searching}>
            {searching ? t('parsing') : t('searchBtn')}
          </button>
        </form>
      </div>

      {/* 课表页：不移除地图节点，只隐藏——否则切回来会拿到已销毁的 AMap 实例 */}
      <div className="dcm-body" style={view === 'timetable' ? undefined : { display: 'none' }}>
        <TimetableView
          t={t}
          campus={campus}
          onGenerate={mergeClassMarkers}
          onToast={showToast}
        />
      </div>

      <div className="dcm-body" style={view === 'timetable' ? { display: 'none' } : undefined}>
        <div className="dcm-map-wrap" data-collapsed={sideOpen ? '0' : '1'}>
          <div className="dcm-map" ref={mapRef} />
          <div className="dcm-skyfade" />
          <div className="dcm-vignette" />
          <span className="dcm-corner" data-pos="tl" />
          <span className="dcm-corner" data-pos="tr" />
          <span className="dcm-corner" data-pos="bl" />
          <span className="dcm-corner" data-pos="br" />

          {ready && <MapHud map={mapInst} campus={campus} t={t} />}

          {amapState === 'loading' && (
            <div className="dcm-loading">
              <div className="dcm-skeleton" />
              <div>{t('loading')}</div>
            </div>
          )}
          {amapState === 'failed' && <div className="dcm-map-fail">{mapError || t('mapError')}</div>}

          {selectedMarker && !routeTarget && (
            <div className="dcm-placecard">
              <div className="dcm-placecard-head">
                <span className="dcm-placecard-icon" data-kind={selectedMarker.kind}>
                  {selectedMarker.kind === 'todo' ? <IconCheck size={13} /> : <IconClock size={13} />}
                </span>
                <div className="dcm-placecard-name">{selectedMarker.name}</div>
                <button className="dcm-collapse-btn" onClick={() => setSelectedId('')} title={t('closeCard')} type="button">
                  <IconClose size={12} />
                </button>
              </div>
              <div className="dcm-placecard-meta">
                {selectedMarker.time ? `${dateLabel(selectedMarker.time.date)} ${fmtTime(selectedMarker.time.hour, selectedMarker.time.minute)}` : t('noDetail')}
                {selectedMarker.endTime ? `-${fmtTime(selectedMarker.endTime.hour, selectedMarker.endTime.minute)}` : ''}
                {Array.isArray(selectedMarker.books) && selectedMarker.books.length ? ` · 📚 ${selectedMarker.books.join('、')}` : ''}
                {selectedMarker.weather ? ` · ${selectedMarker.weather.text} ${selectedMarker.weather.tmin}~${selectedMarker.weather.tmax}℃` : ''}
                {selectedMarker.detail ? ` · ${String(selectedMarker.detail).replace(/\n+/g, ' · ')}` : ''}
              </div>
              <div className="dcm-placecard-actions">
                <button className="dcm-chip" onClick={() => startRoute(selectedMarker)} type="button"><IconRoute size={11} />{t('route')}</button>
                <button className="dcm-chip" onClick={() => startEdit(selectedMarker)} type="button"><IconEdit size={11} />{t('edit')}</button>
                <button className="dcm-chip" onClick={() => shareToSession(selectedMarker)} type="button"><IconShare size={11} />{t('share')}</button>
              </div>
            </div>
          )}

          {toast && (
            <div className="dcm-toast" key={toast}>
              <span className="dcm-dot dcm-dot-home" />{toast}
            </div>
          )}

          {sideOpen === false && (
            <button className="dcm-expand-float" onClick={() => setSideOpen(true)} title={t('expand')} type="button">
              <IconPanel size={13} />{t('expand')}
            </button>
          )}
        </div>

        <div className="dcm-side" data-collapsed={sideOpen ? '0' : '1'}>
          <div className="dcm-side-head">
            <div className="dcm-side-title">
              <span>{t('markers')}</span>
              <span className="dcm-count">{markers.length}</span>
            </div>
            <button className="dcm-collapse-btn" onClick={() => setSideOpen(false)} title={t('collapse')} type="button">
              <IconClose size={12} />
            </button>
          </div>

          {pendingPlace && (
            <div className="dcm-section dcm-section-accent">
              <div className="dcm-placecard-head" style={{ marginBottom: '8px' }}>
                <span className="dcm-placecard-icon" data-kind="trip"><IconPin size={13} /></span>
                <div className="dcm-placecard-name" title={pendingPlace.name}>{pendingPlace.name}</div>
              </div>
              <div className="dcm-card-meta">
                <div className="dcm-meta-row"><IconPin size={11} /><span>{pendingPlace.address}</span></div>
              </div>
              <div className="dcm-card-actions">
                <button className="dcm-btn" onClick={() => addMarker('todo')} type="button">{t('addTodo')}</button>
                <button className="dcm-btn" onClick={() => addMarker('trip')} type="button">{t('addTrip')}</button>
                <button className="dcm-chip" onClick={() => setAsHome(pendingPlace)} type="button">{t('setHome')}</button>
              </div>
            </div>
          )}

          {routeTarget && (
            <div className="dcm-section dcm-section-accent">
              <div className="dcm-section-title">
                <IconRoute size={13} />
                <span>{t('routeTitle')}</span>
                <span className="dcm-spacer" />
                <button className="dcm-collapse-btn" onClick={clearRoute} title={t('routeClose')} type="button">
                  <IconClose size={12} />
                </button>
              </div>
              <div className="dcm-card-meta" style={{ marginBottom: '9px' }}>
                <div className="dcm-meta-row"><IconPin size={11} /><span>{home ? home.name : t('routeFromHome')} → {routeTarget.name}</span></div>
              </div>
              <div className="dcm-route-seg">
                <button className="dcm-btn" data-on={routeMode === 'walk' ? '1' : '0'} onClick={() => changeRouteMode('walk')} type="button">{t('walk')}</button>
                <button className="dcm-btn" data-on={routeMode === 'drive' ? '1' : '0'} onClick={() => changeRouteMode('drive')} type="button">{t('drive')}</button>
                <button className="dcm-btn" data-on={routeMode === 'ride' ? '1' : '0'} onClick={() => changeRouteMode('ride')} type="button">{t('ride')}</button>
              </div>
              {routeSummary && (
                <div className="dcm-route-sum">
                  <span><b>{routeSummary.km}</b>km</span>
                  <span><b>{routeSummary.min}</b>min</span>
                </div>
              )}
              {routeLoading ? (
                <div className="dcm-empty">{t('parsing')}</div>
              ) : routeSteps.length ? (
                <div>{routeSteps.slice(0, 12).map((s, i) => (
                  <div key={i} className="dcm-route-step"><span className="dcm-step-idx">{i + 1}</span><span>{s}</span></div>
                ))}</div>
              ) : (
                <div className="dcm-empty">{t('noRoute')}</div>
              )}
            </div>
          )}

          <div className="dcm-tabs">
            <button className="dcm-tab" data-on={tab === 'all' ? '1' : '0'} onClick={() => setTab('all')} type="button">{t('all')}</button>
            <button className="dcm-tab" data-on={tab === 'todo' ? '1' : '0'} onClick={() => setTab('todo')} type="button">{t('todoTab')}</button>
            <button className="dcm-tab" data-on={tab === 'trip' ? '1' : '0'} onClick={() => setTab('trip')} type="button">{t('tripTab')}</button>
          </div>

          {visibleMarkers.length === 0 ? (
            <div className="dcm-empty">
              <IconPin size={26} strokeWidth={1.2} />
              <div>{t('emptyMarkers')}</div>
            </div>
          ) : (
            <div className="dcm-list">
              {visibleMarkers.map(mk => (
                <div key={mk.id} className="dcm-card" data-kind={mk.kind} data-done={mk.done ? '1' : '0'}
                  data-active={selectedId === mk.id ? '1' : '0'}>
                  <div className="dcm-card-top">
                    <span className="dcm-card-icon">
                      {mk.kind === 'todo' ? <IconCheck size={12} /> : <IconClock size={12} />}
                    </span>
                    <div className="dcm-card-name" onClick={() => flyToMarker(mk)}>{mk.name}</div>
                    <span className="dcm-badge" data-kind={mk.kind}>{mk.kind === 'todo' ? t('todoTab') : t('tripTab')}</span>
                  </div>
                  <div className="dcm-card-meta">
                    {mk.time && (
                      <div className="dcm-meta-row"><IconClock size={11} /><span>{dateLabel(mk.time.date)} {fmtTime(mk.time.hour, mk.time.minute)}</span></div>
                    )}
                    {mk.address && <div className="dcm-meta-row"><IconPin size={11} /><span>{mk.address}</span></div>}
                    {Array.isArray(mk.books) && mk.books.length > 0 && (
                      <div className="dcm-meta-row dcm-wx"><span>📚 {t('bookLabel')}：{mk.books.join('、')}</span></div>
                    )}
                    {mk.weather && (
                      <div className="dcm-meta-row dcm-wx"><span>{mk.weather.icon || ''} {t('wxLabel')}：{mk.weather.text} {mk.weather.tmin}~{mk.weather.tmax}℃{mk.weather.pop != null ? ` · 降水 ${mk.weather.pop}%` : ''}{mk.weather.tip ? ` · ${mk.weather.tip}` : ''}</span></div>
                    )}
                    {mk.detail && <div className="dcm-meta-row"><IconEdit size={11} /><span>{String(mk.detail).replace(/\n+/g, ' · ')}</span></div>}
                  </div>
                  {editingId === mk.id ? (
                    <div className="dcm-edit-row">
                      <input className="dcm-edit-input" value={editText} onChange={(e) => setEditText(e.target.value)}
                        placeholder={t('detailPh')} autoFocus
                        onKeyDown={(e) => { if (e.key === 'Enter') saveEdit() }} />
                      <button className="dcm-chip" onClick={saveEdit} type="button">{t('save')}</button>
                      <button className="dcm-chip" onClick={() => setEditingId(null)} type="button">{t('cancel')}</button>
                    </div>
                  ) : (
                    <div className="dcm-card-actions">
                      <button className="dcm-chip" onClick={() => flyToMarker(mk)} type="button"><IconPin size={10} />{t('placeLabel')}</button>
                      <button className="dcm-chip" onClick={() => startRoute(mk)} type="button"><IconRoute size={10} />{t('route')}</button>
                      <button className="dcm-chip" onClick={() => startEdit(mk)} type="button"><IconEdit size={10} />{t('edit')}</button>
                      {mk.time && (
                        <button className="dcm-chip" data-on={mk.notify ? '1' : '0'} onClick={() => toggleNotify(mk.id)} type="button">
                          <IconBell size={10} />{mk.notify ? t('notifyOn') : t('notifyOff')}
                        </button>
                      )}
                      <button className="dcm-chip" onClick={() => shareToSession(mk)} type="button"><IconShare size={10} />{t('share')}</button>
                      <button className="dcm-chip" onClick={() => toggleDone(mk.id)} type="button">
                        {mk.done ? <><IconUndo size={10} />{t('undo')}</> : <><IconCheck size={10} />{t('done')}</>}
                      </button>
                      <button className="dcm-chip dcm-chip-danger" onClick={() => removeMarker(mk.id)} type="button"><IconTrash size={10} />{t('delete')}</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CampusMapIcon({ size = 16, active = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" style={{ opacity: active ? 1 : 0.72 }}>
      <path d="M9 3.6 3.6 5.8v14.6L9 18.2l6 2.2 5.4-2.2V3.6L15 5.8 9 3.6Z" />
      <path d="M9 3.6v14.6M15 5.8v14.6" />
      <circle cx="12" cy="11" r="1.9" />
    </svg>
  )
}

export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, T), 'campus-map: dictionaries')
  const t = ctx.locale.bind(NS)
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist', id: PANEL_ID, order: 70, label: () => t('panel'), locale: NS,
  }, CampusMapIcon))

  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main', key: PANEL_ID, locale: NS, inject: () => ({ t, onShare: (mk) => ctx.uiWorkspace.startSession(undefined, { prompt: T.zh.sharePrompt(mk), whenDraftExists: 'append' }) }),
  }, CampusMapPanel))
}
