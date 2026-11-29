/**
 * 校园 3D 地图 —— 浏览器半（完整版）。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CAMPUSES, PLACES, matchPlace } from './places.js'

export const name = 'dsh-campus-map'
export const inject = ['slots', 'locale', 'uiWorkspace']

const PANEL_ID = 'campus-map'
const NS = 'campusMap'

const AMAP_PLUGINS = 'AMap.PlaceSearch,AMap.Scale,AMap.ToolBar,AMap.ControlBar,AMap.Driving,AMap.Walking,AMap.Riding'

const CONFIG_HINT = '未配置高德 Key：请在 ~/.dsh/storages/campus-map/amap.json 填入 { "key": "...", "security": "..." }，或设置环境变量 AMAP_JS_KEY / AMAP_SECURITY_JS_CODE 后重启 DSH'
const MARKER_API = '/campus-map/api/markers'
const AMAP_API = '/campus-map/api/amap'
const SETTINGS_API = '/campus-map/api/settings'
const REMIND_ADVANCE_MIN = 10

const DEFAULT_CENTER = [121.120547, 37.652747]
const DEFAULT_ZOOM = 16

const T = {
  zh: {
    panel: '校园地图', title: '校园地图', subtitle: '搜索 · 2D/3D · 标记 · 路线',
    searchPlaceholder: '搜索地点，如「博学楼 早上八点上课」', searchBtn: '搜索',
    locate: '回到校园', mode2d: '2D', mode3d: '3D',
    addTodo: '待办', addTrip: '行程', markers: '标记', todoTab: '待办', tripTab: '行程', all: '全部',
    emptyMarkers: '还没有标记。搜索地点后点「待办/行程」即可记录。',
    delete: '删除', done: '完成', undo: '还原', loading: '地图加载中…', mapError: '地图加载失败',
    noResult: '未找到相关地点', searchFailed: '操作失败', timeLabel: '时间', placeLabel: '定位',
    addSuccess: '已标记', confirmDelete: '删除这条标记？', parsing: '解析中…',
    collapse: '收起标记栏', expand: '展开标记栏',
    setHome: '设为初始位置', homeSet: '已设为初始位置', home: '初始位置',
    campus: '校区', route: '路线', routeTitle: '路线指引', routeClose: '关闭',
    walk: '步行', drive: '驾车', ride: '骑行', from: '起点', to: '终点',
    share: '共享到会话', shared: '已发送到会话', notifyOn: '提醒开', notifyOff: '提醒关',
    edit: '备注', save: '保存', cancel: '取消', detailPh: '备注（可选）',
    notifyPerm: '提醒权限', notifyPermGranted: '已授权提醒', notifyPermDenied: '提醒被拒绝',
    remindToast: (name) => `提醒：${name}`,
    sharePrompt: (m) => `【校园地图标记】${m.kind === 'todo' ? '待办' : '行程'}：${m.name}${m.time ? `，时间 ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ''}${m.address ? `，地点 ${m.address}` : ''}${m.detail ? `。备注：${m.detail}` : ''}`,
    noRoute: '未找到路线', routeFromHome: '当前位置',
  },
  en: {
    panel: 'Campus Map', title: 'Campus Map', subtitle: 'Search · 2D/3D · Mark · Route',
    searchPlaceholder: 'Search a place', searchBtn: 'Search',
    locate: 'Campus', mode2d: '2D', mode3d: '3D',
    addTodo: 'Todo', addTrip: 'Trip', markers: 'Markers', todoTab: 'Todos', tripTab: 'Trips', all: 'All',
    emptyMarkers: 'No markers yet.',
    delete: 'Delete', done: 'Done', undo: 'Undo', loading: 'Loading map…', mapError: 'Map failed to load',
    noResult: 'No place found', searchFailed: 'Failed', timeLabel: 'Time', placeLabel: 'Locate',
    addSuccess: 'Marked', confirmDelete: 'Delete this marker?', parsing: 'Parsing…',
    collapse: 'Hide panel', expand: 'Show panel',
    setHome: 'Set as home', homeSet: 'Home set', home: 'Home',
    campus: 'Campus', route: 'Route', routeTitle: 'Route', routeClose: 'Close',
    walk: 'Walk', drive: 'Drive', ride: 'Ride', from: 'From', to: 'To',
    share: 'Share', shared: 'Sent', notifyOn: 'Notify on', notifyOff: 'Notify off',
    edit: 'Note', save: 'Save', cancel: 'Cancel', detailPh: 'Note (optional)',
    notifyPerm: 'Notify perm', notifyPermGranted: 'Granted', notifyPermDenied: 'Denied',
    remindToast: (name) => `Reminder: ${name}`,
    sharePrompt: (m) => `[Campus Map] ${m.kind === 'todo' ? 'Todo' : 'Trip'}: ${m.name}${m.time ? `, ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ''}${m.address ? `, at ${m.address}` : ''}${m.detail ? `. Note: ${m.detail}` : ''}`,
    noRoute: 'No route found', routeFromHome: 'Current location',
  },
}

const CSS = `
.dcm-root{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--dsw-alias-bg-base,#111318);color:var(--dsw-alias-label-primary,#e9ecf2)}
.dcm-head{display:flex;align-items:center;gap:8px;padding:10px 14px 8px;flex:0 0 auto;flex-wrap:wrap}
.dcm-title{font-size:14px;font-weight:600;white-space:nowrap}
.dcm-sub{display:none}
.dcm-spacer{flex:1}
.dcm-btn{cursor:pointer;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.14));background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));color:inherit;font-size:12px;padding:5px 11px;border-radius:8px;transition:background .16s ease;white-space:nowrap;line-height:1.3;font-family:inherit}
.dcm-btn:hover{background:var(--dsw-alias-bg-layer-3,rgba(255,255,255,.11))}
.dcm-btn[data-on="1"]{background:var(--dsw-alias-brand-primary,#4d6bfe);border-color:var(--dsw-alias-brand-primary,#4d6bfe);color:#fff}
.dcm-btn:disabled{opacity:.5;cursor:default}
.dcm-select{background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.14));border-radius:8px;color:inherit;font-size:12px;padding:5px 8px;outline:none;font-family:inherit;cursor:pointer;max-width:150px}
.dcm-toolbar{display:flex;gap:8px;padding:0 14px 10px;flex:0 0 auto;align-items:center}
.dcm-search{display:flex;gap:8px;flex:1;min-width:0}
.dcm-input{flex:1;background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.14));border-radius:8px;color:inherit;font-size:13px;padding:7px 11px;outline:none;font-family:inherit;min-width:0}
.dcm-input:focus{border-color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dcm-suggest{position:relative;flex:1;display:flex;min-width:0}
.dcm-suggest-list{position:absolute;top:calc(100% + 4px);left:0;right:0;z-index:60;background:var(--dsw-alias-bg-layer-2,#1b1e26);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.14));border-radius:10px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.45);max-height:260px;overflow-y:auto}
.dcm-suggest-item{padding:8px 12px;cursor:pointer;font-size:13px;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.06))}
.dcm-suggest-item:hover{background:var(--dsw-alias-bg-layer-3,rgba(255,255,255,.1))}
.dcm-suggest-item:last-child{border-bottom:none}
.dcm-suggest-name{font-weight:500}
.dcm-suggest-addr{font-size:11px;color:var(--dsw-alias-label-tertiary,#8b93a3);margin-top:1px}
.dcm-body{display:flex;flex:1 1 auto;min-height:0}
.dcm-map-wrap{position:relative;flex:1 1 auto;min-width:0;margin:0 12px 12px;border-radius:12px;overflow:hidden;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.08));background:#0d1016}
.dcm-map{position:absolute;inset:0}
.dcm-map-hint{position:absolute;left:12px;bottom:12px;max-width:calc(100% - 24px);font-size:11px;color:var(--dsw-alias-label-secondary,#b6bdcb);background:rgba(10,12,16,.72);border:1px solid rgba(255,255,255,.1);padding:4px 11px;border-radius:999px;backdrop-filter:blur(8px);pointer-events:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;z-index:20}
.dcm-map-fail{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--dsw-alias-label-tertiary);text-align:center;padding:24px;line-height:1.7}
.dcm-expand-float{position:absolute;top:12px;right:12px;z-index:40;display:none;align-items:center;gap:6px;cursor:pointer;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.16));background:rgba(20,22,28,.82);color:var(--dsw-alias-label-primary,#e9ecf2);font-size:12px;padding:6px 12px;border-radius:8px;backdrop-filter:blur(8px);box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:inherit}
.dcm-expand-float:hover{background:rgba(40,44,54,.9)}
.dcm-map-wrap[data-collapsed="1"] .dcm-expand-float{display:flex}
.dcm-side{width:320px;flex:0 0 320px;border-left:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.08));overflow:auto;padding:0 12px 12px;box-sizing:border-box;transition:flex-basis .18s ease,width .18s ease}
.dcm-side[data-collapsed="1"]{width:0;flex-basis:0;border-left:none;padding:0;overflow:hidden}
.dcm-side-head{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;margin:0 -12px 6px;padding:10px 12px;background:var(--dsw-alias-bg-base,#111318);border-bottom:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.06))}
.dcm-side-title{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary,#b6bdcb);display:flex;align-items:center;gap:6px;flex:1}
.dcm-side-collapse{cursor:pointer;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.14));background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));color:inherit;font-size:11px;padding:3px 8px;border-radius:6px;line-height:1.4;font-family:inherit}
.dcm-side-collapse:hover{background:var(--dsw-alias-bg-layer-3,rgba(255,255,255,.11))}
.dcm-section{border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.08));background:var(--dsw-alias-card-fill,rgba(255,255,255,.035));border-radius:10px;padding:10px 12px;margin-bottom:10px}
.dcm-section-title{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary,#b6bdcb);display:flex;align-items:center;gap:6px;margin-bottom:8px}
.dcm-tabs{display:flex;gap:6px;margin-bottom:8px}
.dcm-tab{flex:1;cursor:pointer;border:1px solid transparent;background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.04));color:var(--dsw-alias-label-secondary,#b6bdcb);padding:6px 8px;border-radius:8px;font-size:12px;text-align:center;transition:all .16s ease;font-family:inherit}
.dcm-tab[data-on="1"]{background:var(--dsw-alias-brand-primary,rgba(77,107,254,.2));border-color:var(--dsw-alias-brand-primary,#4d6bfe);color:var(--dsw-alias-label-primary,#fff)}
.dcm-list{display:flex;flex-direction:column;gap:8px}
.dcm-card{border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.08));background:var(--dsw-alias-card-fill,rgba(255,255,255,.035));border-radius:10px;padding:10px 12px}
.dcm-card[data-done="1"]{opacity:.55}
.dcm-card-head{display:flex;align-items:flex-start;gap:8px}
.dcm-card-name{font-size:13px;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}
.dcm-card-badge{font-size:10px;padding:2px 7px;border-radius:999px;flex:0 0 auto;white-space:nowrap}
.dcm-badge-todo{background:rgba(255,166,77,.2);color:#ffb266}
.dcm-badge-trip{background:rgba(77,176,255,.2);color:#7cc0ff}
.dcm-card-meta{font-size:11px;color:var(--dsw-alias-label-tertiary,#8b93a3);margin-top:5px;line-height:1.5}
.dcm-card-actions{display:flex;gap:5px;margin-top:8px;flex-wrap:wrap}
.dcm-chip{cursor:pointer;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.14));background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));color:inherit;font-size:11px;padding:3px 8px;border-radius:6px;font-family:inherit}
.dcm-chip:hover{background:var(--dsw-alias-bg-layer-3,rgba(255,255,255,.11))}
.dcm-chip[data-on="1"]{color:#7ea2ff;border-color:#4d6bfe}
.dcm-chip-danger{color:#ff8b8b}
.dcm-edit-row{display:flex;gap:6px;margin-top:8px}
.dcm-edit-input{flex:1;background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.14));border-radius:6px;color:inherit;font-size:12px;padding:4px 8px;outline:none;font-family:inherit;min-width:0}
.dcm-empty{font-size:12px;color:var(--dsw-alias-label-tertiary,#8b93a3);padding:20px 6px;line-height:1.7;text-align:center}
.dcm-route-step{font-size:11.5px;color:var(--dsw-alias-label-secondary,#b6bdcb);padding:5px 0;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.05));line-height:1.5}
.dcm-route-step:last-child{border-bottom:none}
.dcm-route-seg{display:flex;gap:6px;margin-bottom:8px}
.dcm-route-seg .dcm-btn{flex:1}
@media (max-width:900px){.dcm-side{width:100%;flex:0 0 auto;border-left:none;border-top:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.08));max-height:45%}.dcm-side[data-collapsed="1"]{width:0;flex-basis:0}}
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
  const [y, m, d] = dateStr.split('-')
  return `${Number(m)}月${Number(d)}日`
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

function CampusMapPanel({ t, onShare }) {
  useStyles(PANEL_ID)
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
  const [routeLoading, setRouteLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  const mapRef = useRef(null)
  const amapRef = useRef(null)
  const placeSearchRef = useRef(null)
  const markerLayerRef = useRef([])
  const routeRef = useRef(null)
  const remindTimerRef = useRef(null)

  const showToast = useCallback((msg) => { setToast(msg); window.setTimeout(() => setToast(''), 3000) }, [])

  useEffect(() => {
    let disposed = false
    loadAmapScript().then((AMap) => {
      if (disposed || !mapRef.current) return
      const map = new AMap.Map(mapRef.current, {
        center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM, viewMode: '3D', pitch: 58, rotation: 0,
        mapStyle: 'amap://styles/whitesmoke', showBuildingBlock: true,
        features: ['bg', 'road', 'building', 'point'], zooms: [3, 20],
      })
      amapRef.current = map
      map.addControl(new AMap.Scale())
      map.addControl(new AMap.ToolBar({ position: 'RT' }))
      map.addControl(new AMap.ControlBar({ position: 'RB' }))
      placeSearchRef.current = new AMap.PlaceSearch({ pageSize: 10, pageIndex: 1, citylimit: false, extensions: 'base' })
      setAmapState('ready')
    }).catch((error) => { if (!disposed) { setMapError(String(error && error.message ? error.message : error)); setAmapState('failed') } })
    return () => {
      disposed = true
      if (amapRef.current) { try { amapRef.current.destroy() } catch { /* ignore */ } amapRef.current = null }
    }
  }, [])

  useEffect(() => {
    if ('Notification' in window) setNotifyPerm(window.Notification.permission)
  }, [])

  useEffect(() => {
    const map = amapRef.current
    if (!map) return
    const timer = window.setTimeout(() => { try { map.resize() } catch { /* ignore */ } }, 220)
    return () => window.clearTimeout(timer)
  }, [sideOpen])

  const loadMarkers = useCallback(async () => {
    try { const d = await (await fetch(MARKER_API)).json(); if (d && Array.isArray(d.markers)) setMarkers(d.markers) } catch { /* ignore */ }
  }, [])
  const loadSettings = useCallback(async () => {
    try { const d = await (await fetch(SETTINGS_API)).json(); if (d && d.home) setHome(d.home) } catch { /* ignore */ }
  }, [])
  useEffect(() => { loadMarkers(); loadSettings() }, [loadMarkers, loadSettings])

  useEffect(() => {
    const map = amapRef.current
    if (!map || amapState !== 'ready') return
    const c = CAMPUSES.find(x => x.id === campusId)
    const center = home ? [home.lng, home.lat] : (c ? c.center : DEFAULT_CENTER)
    map.setCenter(center)
    map.setZoom(home ? 17 : (c ? c.zoom : DEFAULT_ZOOM))
  }, [home, campusId, amapState])

  const persistMarkers = useCallback(async (next) => {
    setMarkers(next)
    try { await fetch(MARKER_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ markers: next }) }) } catch { /* ignore */ }
  }, [])
  const persistSettings = useCallback(async (patch) => {
    try { await fetch(SETTINGS_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch) }) } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const AMap = window.AMap; const map = amapRef.current
    if (!map || !AMap || amapState !== 'ready') return
    markerLayerRef.current.forEach(m => { try { m.remove() } catch { /* ignore */ } })
    markerLayerRef.current = []
    for (const mk of markers) {
      const lng = Number(mk.lng), lat = Number(mk.lat)
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue
      const color = mk.kind === 'todo' ? '#ff9f43' : '#4db0ff'
      const marker = new AMap.Marker({
        position: [lng, lat], title: mk.name,
        content: `<div style="width:16px;height:16px;border-radius:50% 50% 50% 0;background:${color};border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45);transform:rotate(-45deg)"></div>`,
        offset: new AMap.Pixel(0, -8),
      })
      marker.on('click', () => { map.setCenter([lng, lat]); map.setZoom(17) })
      marker.setMap(map)
      markerLayerRef.current.push(marker)
    }
  }, [markers, amapState])

  const switchMode = useCallback((next) => {
    const map = amapRef.current; setMode(next)
    if (!map) return
    if (next === '3d') { map.setViewMode('3D'); map.setPitch(58) }
    else { map.setViewMode('2D'); map.setPitch(0); map.setRotation(0) }
  }, [])

  const locateCampus = useCallback(() => {
    const map = amapRef.current; if (!map) return
    const c = CAMPUSES.find(x => x.id === campusId)
    const center = home ? [home.lng, home.lat] : (c ? c.center : DEFAULT_CENTER)
    map.setCenter(center); map.setZoom(home ? 17 : (c ? c.zoom : DEFAULT_ZOOM))
  }, [home, campusId])

  const onCampusChange = useCallback((e) => {
    const id = e.target.value; setCampusId(id)
    const map = amapRef.current; const c = CAMPUSES.find(x => x.id === id)
    if (map && c) { map.setCenter(c.center); map.setZoom(c.zoom) }
  }, [])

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
    if (ps) {
      ps.search(text, (status, result) => {
        if (status === 'complete' && result.poiList && result.poiList.pois) {
          setSuggestions(result.poiList.pois.slice(0, 8).map(poi => ({ id: poi.id, name: poi.name, address: poi.address || '', location: poi.location })))
        } else setSuggestions([])
      })
    }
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
    const map = amapRef.current; const ps = placeSearchRef.current
    const timeHint = parseTimeHint(q)
    const placeQuery = stripTimePhrase(q) || q

    const local = matchPlace(placeQuery)
    if (local) {
      const place = { name: local.name, address: local.name, lng: local.lng, lat: local.lat }
      setPendingPlace(place)
      if (map) { map.setCenter([local.lng, local.lat]); map.setZoom(17) }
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
        setPendingPlace(place)
        if (map) { map.setCenter([lng, lat]); map.setZoom(17) }
        const timeStr = timeHint ? ` · ${dateLabel(absDate(timeHint.dayOffset))} ${fmtTime(timeHint.hour, timeHint.minute)}` : ''
        showToast(`${t('placeLabel')}：${place.name}${timeStr}`)
      } else showToast(t('noResult'))
    })
  }, [query, t, showToast])

  const onSearchSubmit = useCallback((e) => { if (e && e.preventDefault) e.preventDefault(); doSearch() }, [doSearch])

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
  }, [markers, persistMarkers, t])

  const flyToMarker = useCallback((mk) => {
    const map = amapRef.current; if (!map) return
    map.setCenter([Number(mk.lng), Number(mk.lat)]); map.setZoom(17)
  }, [])

  const startEdit = useCallback((mk) => { setEditingId(mk.id); setEditText(mk.detail || '') }, [])
  const saveEdit = useCallback(async () => {
    if (!editingId) return
    await persistMarkers(markers.map(m => m.id === editingId ? { ...m, detail: editText } : m))
    setEditingId(null); setEditText('')
  }, [editingId, editText, markers, persistMarkers])

  const shareToSession = useCallback(async (mk) => {
    if (onShare) {
      onShare(mk)
      showToast(t('shared'))
    } else {
      showToast(t('searchFailed'))
    }
  }, [onShare, t, showToast])

  const clearRoute = useCallback(() => {
    if (routeRef.current) { try { routeRef.current.clear() } catch { /* ignore */ } routeRef.current = null }
    setRouteSteps([]); setRouteTarget(null)
  }, [])

  const doRoute = useCallback((mk, m) => {
    const map = amapRef.current; const AMap = window.AMap
    if (!map || !AMap) return
    if (routeRef.current) { try { routeRef.current.clear() } catch { /* ignore */ } }
    const c = CAMPUSES.find(x => x.id === campusId)
    const from = home ? [home.lng, home.lat] : (c ? c.center : DEFAULT_CENTER)
    const to = [Number(mk.lng), Number(mk.lat)]
    setRouteLoading(true); setRouteSteps([])
    let inst
    if (m === 'drive') inst = new AMap.Driving({ map })
    else if (m === 'ride') inst = new AMap.Riding({ map })
    else inst = new AMap.Walking({ map })
    routeRef.current = inst
    inst.search(from, to, (status, result) => {
      setRouteLoading(false)
      if (status === 'complete' && result.routes && result.routes.length) {
        setRouteSteps((result.routes[0].steps || []).map(s => s.instruction || s.text || '').filter(Boolean))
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
          showToast(t.remindToast(mk.name))
          if ('Notification' in window && window.Notification.permission === 'granted') {
            try { new window.Notification('校园地图提醒', { body: `${mk.name} ${fmtTime(mk.time.hour, mk.time.minute)}${mk.detail ? ' · ' + mk.detail : ''}` }) } catch { /* ignore */ }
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

  return (
    <div className="dcm-root">
      <div className="dcm-head">
        <div className="dcm-title">{t('title')}</div>
        <div className="dcm-sub">{t('subtitle')}</div>
        <select className="dcm-select" value={campusId} onChange={onCampusChange} title={t('campus')}>
          {CAMPUSES.map(c => <option key={c.id} value={c.id}>{c.short}</option>)}
        </select>
        <div className="dcm-spacer" />
        <button className="dcm-btn" onClick={grantNotify} title={t('notifyPerm')}>
          {notifyPerm === 'granted' ? '🔔✓' : '🔔'}
        </button>
        {home && <span style={{ fontSize: '11px', color: 'var(--dsw-alias-label-tertiary,#8b93a3)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={home.name}>{t('home')}：{home.name}</span>}
        <button className="dcm-btn" onClick={locateCampus}>{t('locate')}</button>
        <button className="dcm-btn" data-on={mode === '2d' ? '1' : '0'} onClick={() => switchMode('2d')}>{t('mode2d')}</button>
        <button className="dcm-btn" data-on={mode === '3d' ? '1' : '0'} onClick={() => switchMode('3d')}>{t('mode3d')}</button>
      </div>

      <div className="dcm-toolbar">
        <form className="dcm-search" onSubmit={onSearchSubmit}>
          <div className="dcm-suggest">
            <input className="dcm-input" value={query} onChange={onQueryChange} placeholder={t('searchPlaceholder')}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); doSearch() } }} />
            {suggestions.length > 0 && (
              <div className="dcm-suggest-list">
                {suggestions.map(tip => (
                  <div key={tip.id || tip.name} className="dcm-suggest-item"
                    onMouseDown={(e) => { e.preventDefault(); setQuery(tip.name); setSuggestions([]); doSearch(tip.name) }}>
                    <div className="dcm-suggest-name">{tip.name}</div>
                    <div className="dcm-suggest-addr">{tip.address}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="dcm-btn" type="submit" disabled={searching}>{searching ? t('parsing') : t('searchBtn')}</button>
        </form>
      </div>

      <div className="dcm-body">
        <div className="dcm-map-wrap" data-collapsed={sideOpen ? '0' : '1'}>
          <div className="dcm-map" ref={mapRef} />
          {sideOpen === false && (
            <button className="dcm-expand-float" onClick={() => setSideOpen(true)} title={t('expand')}>
              <span style={{ fontSize: '14px', lineHeight: 1 }}>◧</span>{t('expand')}
            </button>
          )}
          {amapState === 'loading' && <div className="dcm-map-fail">{t('loading')}</div>}
          {amapState === 'failed' && <div className="dcm-map-fail">{mapError || t('mapError')}</div>}
          {amapState === 'ready' && <div className="dcm-map-hint">{toast || t('subtitle')}</div>}
        </div>

        <div className="dcm-side" data-collapsed={sideOpen ? '0' : '1'}>
          <div className="dcm-side-head">
            <div className="dcm-side-title">
              <span>{t('markers')}</span>
              <span style={{ color: 'var(--dsw-alias-label-tertiary,#8b93a3)' }}>({markers.length})</span>
            </div>
            <button className="dcm-side-collapse" onClick={() => setSideOpen(false)} title={t('collapse')}>✕</button>
          </div>

          {routeTarget && (
            <div className="dcm-section" style={{ borderColor: 'var(--dsw-alias-brand-primary,#4d6bfe)' }}>
              <div className="dcm-section-title">
                <span>{t('routeTitle')}</span>
                <span className="dcm-spacer" />
                <button className="dcm-side-collapse" onClick={clearRoute}>{t('routeClose')}</button>
              </div>
              <div className="dcm-card-meta" style={{ marginBottom: '8px' }}>
                {t('from')}：{home ? home.name : t('routeFromHome')} → {t('to')}：{routeTarget.name}
              </div>
              <div className="dcm-route-seg">
                <button className="dcm-btn" data-on={routeMode === 'walk' ? '1' : '0'} onClick={() => changeRouteMode('walk')}>{t('walk')}</button>
                <button className="dcm-btn" data-on={routeMode === 'drive' ? '1' : '0'} onClick={() => changeRouteMode('drive')}>{t('drive')}</button>
                <button className="dcm-btn" data-on={routeMode === 'ride' ? '1' : '0'} onClick={() => changeRouteMode('ride')}>{t('ride')}</button>
              </div>
              {routeLoading ? (
                <div className="dcm-empty">{t('parsing')}</div>
              ) : routeSteps.length ? (
                <div>{routeSteps.slice(0, 12).map((s, i) => <div key={i} className="dcm-route-step">{i + 1}. {s}</div>)}</div>
              ) : (
                <div className="dcm-empty">{t('noRoute')}</div>
              )}
            </div>
          )}

          {pendingPlace && (
            <div className="dcm-section" style={{ borderColor: 'var(--dsw-alias-brand-primary,#4d6bfe)' }}>
              <div className="dcm-card-head"><div className="dcm-card-name">{pendingPlace.name}</div></div>
              <div className="dcm-card-meta">{pendingPlace.address}</div>
              <div className="dcm-card-actions">
                <button className="dcm-btn" onClick={() => addMarker('todo')}>{t('addTodo')}</button>
                <button className="dcm-btn" onClick={() => addMarker('trip')}>{t('addTrip')}</button>
                <button className="dcm-chip" onClick={() => setAsHome(pendingPlace)}>{t('setHome')}</button>
              </div>
            </div>
          )}

          <div className="dcm-tabs">
            <button className="dcm-tab" data-on={tab === 'all' ? '1' : '0'} onClick={() => setTab('all')}>{t('all')}</button>
            <button className="dcm-tab" data-on={tab === 'todo' ? '1' : '0'} onClick={() => setTab('todo')}>{t('todoTab')}</button>
            <button className="dcm-tab" data-on={tab === 'trip' ? '1' : '0'} onClick={() => setTab('trip')}>{t('tripTab')}</button>
          </div>

          {visibleMarkers.length === 0 ? (
            <div className="dcm-empty">{t('emptyMarkers')}</div>
          ) : (
            <div className="dcm-list">
              {visibleMarkers.map(mk => (
                <div key={mk.id} className="dcm-card" data-done={mk.done ? '1' : '0'}>
                  <div className="dcm-card-head">
                    <div className="dcm-card-name" onClick={() => flyToMarker(mk)}>{mk.name}</div>
                    <span className={`dcm-card-badge ${mk.kind === 'todo' ? 'dcm-badge-todo' : 'dcm-badge-trip'}`}>{mk.kind === 'todo' ? t('todoTab') : t('tripTab')}</span>
                  </div>
                  <div className="dcm-card-meta">
                    {mk.time ? `${t('timeLabel')}：${dateLabel(mk.time.date)} ${fmtTime(mk.time.hour, mk.time.minute)}` : ''}
                    {mk.address ? ` · ${mk.address}` : ''}
                    {mk.detail ? ` · ${mk.detail}` : ''}
                  </div>
                  {editingId === mk.id ? (
                    <div className="dcm-edit-row">
                      <input className="dcm-edit-input" value={editText} onChange={(e) => setEditText(e.target.value)} placeholder={t('detailPh')} autoFocus
                        onKeyDown={(e) => { if (e.key === 'Enter') saveEdit() }} />
                      <button className="dcm-chip" onClick={saveEdit}>{t('save')}</button>
                      <button className="dcm-chip" onClick={() => setEditingId(null)}>{t('cancel')}</button>
                    </div>
                  ) : (
                    <div className="dcm-card-actions">
                      <button className="dcm-chip" onClick={() => flyToMarker(mk)}>{t('placeLabel')}</button>
                      <button className="dcm-chip" onClick={() => startRoute(mk)}>{t('route')}</button>
                      <button className="dcm-chip" onClick={() => startEdit(mk)}>{t('edit')}</button>
                      {mk.time && (
                        <button className="dcm-chip" data-on={mk.notify ? '1' : '0'} onClick={() => toggleNotify(mk.id)}>
                          {mk.notify ? t('notifyOn') : t('notifyOff')}
                        </button>
                      )}
                      <button className="dcm-chip" onClick={() => shareToSession(mk)}>{t('share')}</button>
                      <button className="dcm-chip" onClick={() => toggleDone(mk.id)}>{mk.done ? t('undo') : t('done')}</button>
                      <button className="dcm-chip dcm-chip-danger" onClick={() => removeMarker(mk.id)}>{t('delete')}</button>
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
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: active ? 1 : 0.72 }}>
      <path d="M12 3c-3 3-6 5.4-6 9a6 6 0 0 0 12 0c0-3.6-3-6-6-9Z" />
      <circle cx="12" cy="12" r="2.2" />
      <path d="M12 3v4" />
      <path d="M7.5 5.5l3.4 2.6M16.5 5.5l-3.4 2.6" />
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
