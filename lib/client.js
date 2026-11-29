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
		var import_react = require("react");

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

		// src/client.jsx
		var import_jsx_runtime = require("react/jsx-runtime");
		var name = "dsh-campus-map";
		var inject = ["slots", "locale", "uiWorkspace"];
		var PANEL_ID = "campus-map";
		var NS = "campusMap";
		var AMAP_PLUGINS = "AMap.PlaceSearch,AMap.Scale,AMap.ToolBar,AMap.ControlBar,AMap.Driving,AMap.Walking,AMap.Riding";
		var CONFIG_HINT = '未配置高德 Key：请在 ~/.dsh/storages/campus-map/amap.json 填入 { "key": "...", "security": "..." }，或设置环境变量 AMAP_JS_KEY / AMAP_SECURITY_JS_CODE 后重启 DSH';
		var MARKER_API = "/campus-map/api/markers";
		var AMAP_API = "/campus-map/api/amap";
		var SETTINGS_API = "/campus-map/api/settings";
		var REMIND_ADVANCE_MIN = 10;
		var DEFAULT_CENTER = [121.120547, 37.652747];
		var DEFAULT_ZOOM = 16;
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
		    emptyMarkers: "还没有标记。搜索地点后点「待办/行程」即可记录。",
		    delete: "删除",
		    done: "完成",
		    undo: "还原",
		    loading: "地图加载中…",
		    mapError: "地图加载失败",
		    noResult: "未找到相关地点",
		    searchFailed: "操作失败",
		    timeLabel: "时间",
		    placeLabel: "定位",
		    addSuccess: "已标记",
		    confirmDelete: "删除这条标记？",
		    parsing: "解析中…",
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
		    sharePrompt: (m) => `【校园地图标记】${m.kind === "todo" ? "待办" : "行程"}：${m.name}${m.time ? `，时间 ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ""}${m.address ? `，地点 ${m.address}` : ""}${m.detail ? `。备注：${m.detail}` : ""}`,
		    noRoute: "未找到路线",
		    routeFromHome: "当前位置"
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
		    emptyMarkers: "No markers yet.",
		    delete: "Delete",
		    done: "Done",
		    undo: "Undo",
		    loading: "Loading map…",
		    mapError: "Map failed to load",
		    noResult: "No place found",
		    searchFailed: "Failed",
		    timeLabel: "Time",
		    placeLabel: "Locate",
		    addSuccess: "Marked",
		    confirmDelete: "Delete this marker?",
		    parsing: "Parsing…",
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
		    sharePrompt: (m) => `[Campus Map] ${m.kind === "todo" ? "Todo" : "Trip"}: ${m.name}${m.time ? `, ${dateLabel(m.time.date)} ${fmtTime(m.time.hour, m.time.minute)}` : ""}${m.address ? `, at ${m.address}` : ""}${m.detail ? `. Note: ${m.detail}` : ""}`,
		    noRoute: "No route found",
		    routeFromHome: "Current location"
		  }
		};
		var CSS = `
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
		`;
		function useStyles(id) {
		  (0, import_react.useEffect)(() => {
		    const el = document.createElement("style");
		    el.setAttribute("data-plugin", id);
		    el.textContent = CSS;
		    document.head.appendChild(el);
		    return () => {
		      el.remove();
		    };
		  }, [id]);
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
		  const [y, m, d] = dateStr.split("-");
		  return `${Number(m)}月${Number(d)}日`;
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
		function CampusMapPanel({ t, onShare }) {
		  useStyles(PANEL_ID);
		  const [amapState, setAmapState] = (0, import_react.useState)("loading");
		  const [mapError, setMapError] = (0, import_react.useState)("");
		  const [mode, setMode] = (0, import_react.useState)("3d");
		  const [query, setQuery] = (0, import_react.useState)("");
		  const [suggestions, setSuggestions] = (0, import_react.useState)([]);
		  const [searching, setSearching] = (0, import_react.useState)(false);
		  const [markers, setMarkers] = (0, import_react.useState)([]);
		  const [tab, setTab] = (0, import_react.useState)("all");
		  const [pendingPlace, setPendingPlace] = (0, import_react.useState)(null);
		  const [toast, setToast] = (0, import_react.useState)("");
		  const [sideOpen, setSideOpen] = (0, import_react.useState)(true);
		  const [home, setHome] = (0, import_react.useState)(null);
		  const [campusId, setCampusId] = (0, import_react.useState)(CAMPUSES[0] ? CAMPUSES[0].id : "");
		  const [notifyPerm, setNotifyPerm] = (0, import_react.useState)("default");
		  const [routeTarget, setRouteTarget] = (0, import_react.useState)(null);
		  const [routeMode, setRouteMode] = (0, import_react.useState)("walk");
		  const [routeSteps, setRouteSteps] = (0, import_react.useState)([]);
		  const [routeLoading, setRouteLoading] = (0, import_react.useState)(false);
		  const [editingId, setEditingId] = (0, import_react.useState)(null);
		  const [editText, setEditText] = (0, import_react.useState)("");
		  const mapRef = (0, import_react.useRef)(null);
		  const amapRef = (0, import_react.useRef)(null);
		  const placeSearchRef = (0, import_react.useRef)(null);
		  const markerLayerRef = (0, import_react.useRef)([]);
		  const routeRef = (0, import_react.useRef)(null);
		  const remindTimerRef = (0, import_react.useRef)(null);
		  const showToast = (0, import_react.useCallback)((msg) => {
		    setToast(msg);
		    window.setTimeout(() => setToast(""), 3e3);
		  }, []);
		  (0, import_react.useEffect)(() => {
		    let disposed = false;
		    loadAmapScript().then((AMap) => {
		      if (disposed || !mapRef.current) return;
		      const map = new AMap.Map(mapRef.current, {
		        center: DEFAULT_CENTER,
		        zoom: DEFAULT_ZOOM,
		        viewMode: "3D",
		        pitch: 58,
		        rotation: 0,
		        mapStyle: "amap://styles/whitesmoke",
		        showBuildingBlock: true,
		        features: ["bg", "road", "building", "point"],
		        zooms: [3, 20]
		      });
		      amapRef.current = map;
		      map.addControl(new AMap.Scale());
		      map.addControl(new AMap.ToolBar({ position: "RT" }));
		      map.addControl(new AMap.ControlBar({ position: "RB" }));
		      placeSearchRef.current = new AMap.PlaceSearch({ pageSize: 10, pageIndex: 1, citylimit: false, extensions: "base" });
		      setAmapState("ready");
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
		    };
		  }, []);
		  (0, import_react.useEffect)(() => {
		    if ("Notification" in window) setNotifyPerm(window.Notification.permission);
		  }, []);
		  (0, import_react.useEffect)(() => {
		    const map = amapRef.current;
		    if (!map) return;
		    const timer = window.setTimeout(() => {
		      try {
		        map.resize();
		      } catch {
		      }
		    }, 220);
		    return () => window.clearTimeout(timer);
		  }, [sideOpen]);
		  const loadMarkers = (0, import_react.useCallback)(async () => {
		    try {
		      const d = await (await fetch(MARKER_API)).json();
		      if (d && Array.isArray(d.markers)) setMarkers(d.markers);
		    } catch {
		    }
		  }, []);
		  const loadSettings = (0, import_react.useCallback)(async () => {
		    try {
		      const d = await (await fetch(SETTINGS_API)).json();
		      if (d && d.home) setHome(d.home);
		    } catch {
		    }
		  }, []);
		  (0, import_react.useEffect)(() => {
		    loadMarkers();
		    loadSettings();
		  }, [loadMarkers, loadSettings]);
		  (0, import_react.useEffect)(() => {
		    const map = amapRef.current;
		    if (!map || amapState !== "ready") return;
		    const c = CAMPUSES.find((x) => x.id === campusId);
		    const center = home ? [home.lng, home.lat] : c ? c.center : DEFAULT_CENTER;
		    map.setCenter(center);
		    map.setZoom(home ? 17 : c ? c.zoom : DEFAULT_ZOOM);
		  }, [home, campusId, amapState]);
		  const persistMarkers = (0, import_react.useCallback)(async (next) => {
		    setMarkers(next);
		    try {
		      await fetch(MARKER_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ markers: next }) });
		    } catch {
		    }
		  }, []);
		  const persistSettings = (0, import_react.useCallback)(async (patch) => {
		    try {
		      await fetch(SETTINGS_API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
		    } catch {
		    }
		  }, []);
		  (0, import_react.useEffect)(() => {
		    const AMap = window.AMap;
		    const map = amapRef.current;
		    if (!map || !AMap || amapState !== "ready") return;
		    markerLayerRef.current.forEach((m) => {
		      try {
		        m.remove();
		      } catch {
		      }
		    });
		    markerLayerRef.current = [];
		    for (const mk of markers) {
		      const lng = Number(mk.lng), lat = Number(mk.lat);
		      if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
		      const color = mk.kind === "todo" ? "#ff9f43" : "#4db0ff";
		      const marker = new AMap.Marker({
		        position: [lng, lat],
		        title: mk.name,
		        content: `<div style="width:16px;height:16px;border-radius:50% 50% 50% 0;background:${color};border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45);transform:rotate(-45deg)"></div>`,
		        offset: new AMap.Pixel(0, -8)
		      });
		      marker.on("click", () => {
		        map.setCenter([lng, lat]);
		        map.setZoom(17);
		      });
		      marker.setMap(map);
		      markerLayerRef.current.push(marker);
		    }
		  }, [markers, amapState]);
		  const switchMode = (0, import_react.useCallback)((next) => {
		    const map = amapRef.current;
		    setMode(next);
		    if (!map) return;
		    if (next === "3d") {
		      map.setViewMode("3D");
		      map.setPitch(58);
		    } else {
		      map.setViewMode("2D");
		      map.setPitch(0);
		      map.setRotation(0);
		    }
		  }, []);
		  const locateCampus = (0, import_react.useCallback)(() => {
		    const map = amapRef.current;
		    if (!map) return;
		    const c = CAMPUSES.find((x) => x.id === campusId);
		    const center = home ? [home.lng, home.lat] : c ? c.center : DEFAULT_CENTER;
		    map.setCenter(center);
		    map.setZoom(home ? 17 : c ? c.zoom : DEFAULT_ZOOM);
		  }, [home, campusId]);
		  const onCampusChange = (0, import_react.useCallback)((e) => {
		    const id = e.target.value;
		    setCampusId(id);
		    const map = amapRef.current;
		    const c = CAMPUSES.find((x) => x.id === id);
		    if (map && c) {
		      map.setCenter(c.center);
		      map.setZoom(c.zoom);
		    }
		  }, []);
		  const setAsHome = (0, import_react.useCallback)(async (place) => {
		    const h = { lng: place.lng, lat: place.lat, name: place.name };
		    setHome(h);
		    await persistSettings({ version: 1, home: h });
		    showToast(`${t("homeSet")}：${place.name}`);
		  }, [persistSettings, showToast, t]);
		  const runSuggest = (0, import_react.useCallback)((text) => {
		    const AMap = window.AMap;
		    if (!AMap || !text.trim()) {
		      setSuggestions([]);
		      return;
		    }
		    const ps = placeSearchRef.current;
		    if (ps) {
		      ps.search(text, (status, result) => {
		        if (status === "complete" && result.poiList && result.poiList.pois) {
		          setSuggestions(result.poiList.pois.slice(0, 8).map((poi) => ({ id: poi.id, name: poi.name, address: poi.address || "", location: poi.location })));
		        } else setSuggestions([]);
		      });
		    }
		  }, []);
		  const onQueryChange = (0, import_react.useCallback)((e) => {
		    const v = e.target.value;
		    setQuery(v);
		    window.clearTimeout(window.__suggestTimer);
		    window.__suggestTimer = window.setTimeout(() => runSuggest(v), 300);
		  }, [runSuggest]);
		  const doSearch = (0, import_react.useCallback)(async (text) => {
		    const q = (text !== void 0 ? text : query).trim();
		    if (!q) return;
		    setSearching(true);
		    setSuggestions([]);
		    const map = amapRef.current;
		    const ps = placeSearchRef.current;
		    const timeHint = parseTimeHint(q);
		    const placeQuery = stripTimePhrase(q) || q;
		    const local = matchPlace(placeQuery);
		    if (local) {
		      const place = { name: local.name, address: local.name, lng: local.lng, lat: local.lat };
		      setPendingPlace(place);
		      if (map) {
		        map.setCenter([local.lng, local.lat]);
		        map.setZoom(17);
		      }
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
		        if (map) {
		          map.setCenter([lng, lat]);
		          map.setZoom(17);
		        }
		        const timeStr = timeHint ? ` · ${dateLabel(absDate(timeHint.dayOffset))} ${fmtTime(timeHint.hour, timeHint.minute)}` : "";
		        showToast(`${t("placeLabel")}：${place.name}${timeStr}`);
		      } else showToast(t("noResult"));
		    });
		  }, [query, t, showToast]);
		  const onSearchSubmit = (0, import_react.useCallback)((e) => {
		    if (e && e.preventDefault) e.preventDefault();
		    doSearch();
		  }, [doSearch]);
		  const addMarker = (0, import_react.useCallback)(async (kind) => {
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
		  }, [pendingPlace, query, markers, persistMarkers, t, showToast]);
		  const toggleDone = (0, import_react.useCallback)(async (id) => {
		    await persistMarkers(markers.map((m) => m.id === id ? { ...m, done: !m.done } : m));
		  }, [markers, persistMarkers]);
		  const toggleNotify = (0, import_react.useCallback)(async (id) => {
		    await persistMarkers(markers.map((m) => m.id === id ? { ...m, notify: !m.notify } : m));
		  }, [markers, persistMarkers]);
		  const removeMarker = (0, import_react.useCallback)(async (id) => {
		    if (!window.confirm(t("confirmDelete"))) return;
		    await persistMarkers(markers.filter((m) => m.id !== id));
		  }, [markers, persistMarkers, t]);
		  const flyToMarker = (0, import_react.useCallback)((mk) => {
		    const map = amapRef.current;
		    if (!map) return;
		    map.setCenter([Number(mk.lng), Number(mk.lat)]);
		    map.setZoom(17);
		  }, []);
		  const startEdit = (0, import_react.useCallback)((mk) => {
		    setEditingId(mk.id);
		    setEditText(mk.detail || "");
		  }, []);
		  const saveEdit = (0, import_react.useCallback)(async () => {
		    if (!editingId) return;
		    await persistMarkers(markers.map((m) => m.id === editingId ? { ...m, detail: editText } : m));
		    setEditingId(null);
		    setEditText("");
		  }, [editingId, editText, markers, persistMarkers]);
		  const shareToSession = (0, import_react.useCallback)(async (mk) => {
		    if (onShare) {
		      onShare(mk);
		      showToast(t("shared"));
		    } else {
		      showToast(t("searchFailed"));
		    }
		  }, [onShare, t, showToast]);
		  const clearRoute = (0, import_react.useCallback)(() => {
		    if (routeRef.current) {
		      try {
		        routeRef.current.clear();
		      } catch {
		      }
		      routeRef.current = null;
		    }
		    setRouteSteps([]);
		    setRouteTarget(null);
		  }, []);
		  const doRoute = (0, import_react.useCallback)((mk, m) => {
		    const map = amapRef.current;
		    const AMap = window.AMap;
		    if (!map || !AMap) return;
		    if (routeRef.current) {
		      try {
		        routeRef.current.clear();
		      } catch {
		      }
		    }
		    const c = CAMPUSES.find((x) => x.id === campusId);
		    const from = home ? [home.lng, home.lat] : c ? c.center : DEFAULT_CENTER;
		    const to = [Number(mk.lng), Number(mk.lat)];
		    setRouteLoading(true);
		    setRouteSteps([]);
		    let inst;
		    if (m === "drive") inst = new AMap.Driving({ map });
		    else if (m === "ride") inst = new AMap.Riding({ map });
		    else inst = new AMap.Walking({ map });
		    routeRef.current = inst;
		    inst.search(from, to, (status, result) => {
		      setRouteLoading(false);
		      if (status === "complete" && result.routes && result.routes.length) {
		        setRouteSteps((result.routes[0].steps || []).map((s) => s.instruction || s.text || "").filter(Boolean));
		      } else {
		        setRouteSteps([]);
		        showToast(t("noRoute"));
		      }
		    });
		  }, [home, campusId, showToast, t]);
		  const startRoute = (0, import_react.useCallback)((mk) => {
		    setRouteTarget(mk);
		    doRoute(mk, routeMode);
		  }, [routeMode, doRoute]);
		  const changeRouteMode = (0, import_react.useCallback)((m) => {
		    setRouteMode(m);
		    if (routeTarget) doRoute(routeTarget, m);
		  }, [routeTarget, doRoute]);
		  (0, import_react.useEffect)(() => {
		    const check = () => {
		      const now = /* @__PURE__ */ new Date();
		      for (const mk of markers) {
		        if (!mk.notify || mk.done || !mk.time || !mk.time.date) continue;
		        const [y, mo, d] = mk.time.date.split("-").map(Number);
		        const target = new Date(y, mo - 1, d, mk.time.hour, mk.time.minute, 0);
		        const remindAt = target.getTime() - REMIND_ADVANCE_MIN * 6e4;
		        const key = `${mk.time.date}-${mk.time.hour}-${mk.time.minute}`;
		        if (now.getTime() >= remindAt && now.getTime() < target.getTime() + 10 * 6e4 && mk.notifiedKey !== key) {
		          showToast(t.remindToast(mk.name));
		          if ("Notification" in window && window.Notification.permission === "granted") {
		            try {
		              new window.Notification("校园地图提醒", { body: `${mk.name} ${fmtTime(mk.time.hour, mk.time.minute)}${mk.detail ? " · " + mk.detail : ""}` });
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
		  const grantNotify = (0, import_react.useCallback)(async () => {
		    const r = await requestNotifyPerm();
		    if (r === "granted") {
		      setNotifyPerm("granted");
		      showToast(t("notifyPermGranted"));
		    } else if (r === "denied") {
		      setNotifyPerm("denied");
		      showToast(t("notifyPermDenied"));
		    }
		  }, [showToast, t]);
		  const visibleMarkers = (0, import_react.useMemo)(() => tab === "all" ? markers : markers.filter((m) => m.kind === tab), [markers, tab]);
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-root", children: [
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-head", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-title", children: t("title") }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-sub", children: t("subtitle") }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { className: "dcm-select", value: campusId, onChange: onCampusChange, title: t("campus"), children: CAMPUSES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: c.id, children: c.short }, c.id)) }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-spacer" }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", onClick: grantNotify, title: t("notifyPerm"), children: notifyPerm === "granted" ? "🔔✓" : "🔔" }),
		      home && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: "11px", color: "var(--dsw-alias-label-tertiary,#8b93a3)", maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: home.name, children: [
		        t("home"),
		        "：",
		        home.name
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", onClick: locateCampus, children: t("locate") }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", "data-on": mode === "2d" ? "1" : "0", onClick: () => switchMode("2d"), children: t("mode2d") }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", "data-on": mode === "3d" ? "1" : "0", onClick: () => switchMode("3d"), children: t("mode3d") })
		    ] }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-toolbar", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: "dcm-search", onSubmit: onSearchSubmit, children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-suggest", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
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
		        suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-suggest-list", children: suggestions.map((tip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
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
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-suggest-name", children: tip.name }),
		              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-suggest-addr", children: tip.address })
		            ]
		          },
		          tip.id || tip.name
		        )) })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", type: "submit", disabled: searching, children: searching ? t("parsing") : t("searchBtn") })
		    ] }) }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-body", children: [
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-map-wrap", "data-collapsed": sideOpen ? "0" : "1", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-map", ref: mapRef }),
		        sideOpen === false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { className: "dcm-expand-float", onClick: () => setSideOpen(true), title: t("expand"), children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: "14px", lineHeight: 1 }, children: "◧" }),
		          t("expand")
		        ] }),
		        amapState === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-map-fail", children: t("loading") }),
		        amapState === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-map-fail", children: mapError || t("mapError") }),
		        amapState === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-map-hint", children: toast || t("subtitle") })
		      ] }),
		      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-side", "data-collapsed": sideOpen ? "0" : "1", children: [
		        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-side-head", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-side-title", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("markers") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { color: "var(--dsw-alias-label-tertiary,#8b93a3)" }, children: [
		              "(",
		              markers.length,
		              ")"
		            ] })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-side-collapse", onClick: () => setSideOpen(false), title: t("collapse"), children: "✕" })
		        ] }),
		        routeTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-section", style: { borderColor: "var(--dsw-alias-brand-primary,#4d6bfe)" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-section-title", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("routeTitle") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dcm-spacer" }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-side-collapse", onClick: clearRoute, children: t("routeClose") })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-meta", style: { marginBottom: "8px" }, children: [
		            t("from"),
		            "：",
		            home ? home.name : t("routeFromHome"),
		            " → ",
		            t("to"),
		            "：",
		            routeTarget.name
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-route-seg", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", "data-on": routeMode === "walk" ? "1" : "0", onClick: () => changeRouteMode("walk"), children: t("walk") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", "data-on": routeMode === "drive" ? "1" : "0", onClick: () => changeRouteMode("drive"), children: t("drive") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", "data-on": routeMode === "ride" ? "1" : "0", onClick: () => changeRouteMode("ride"), children: t("ride") })
		          ] }),
		          routeLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-empty", children: t("parsing") }) : routeSteps.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: routeSteps.slice(0, 12).map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-route-step", children: [
		            i + 1,
		            ". ",
		            s
		          ] }, i)) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-empty", children: t("noRoute") })
		        ] }),
		        pendingPlace && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-section", style: { borderColor: "var(--dsw-alias-brand-primary,#4d6bfe)" }, children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-card-head", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-card-name", children: pendingPlace.name }) }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-card-meta", children: pendingPlace.address }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-actions", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", onClick: () => addMarker("todo"), children: t("addTodo") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-btn", onClick: () => addMarker("trip"), children: t("addTrip") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: () => setAsHome(pendingPlace), children: t("setHome") })
		          ] })
		        ] }),
		        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-tabs", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-tab", "data-on": tab === "all" ? "1" : "0", onClick: () => setTab("all"), children: t("all") }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-tab", "data-on": tab === "todo" ? "1" : "0", onClick: () => setTab("todo"), children: t("todoTab") }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-tab", "data-on": tab === "trip" ? "1" : "0", onClick: () => setTab("trip"), children: t("tripTab") })
		        ] }),
		        visibleMarkers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-empty", children: t("emptyMarkers") }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-list", children: visibleMarkers.map((mk) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card", "data-done": mk.done ? "1" : "0", children: [
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-head", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dcm-card-name", onClick: () => flyToMarker(mk), children: mk.name }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dcm-card-badge ${mk.kind === "todo" ? "dcm-badge-todo" : "dcm-badge-trip"}`, children: mk.kind === "todo" ? t("todoTab") : t("tripTab") })
		          ] }),
		          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-meta", children: [
		            mk.time ? `${t("timeLabel")}：${dateLabel(mk.time.date)} ${fmtTime(mk.time.hour, mk.time.minute)}` : "",
		            mk.address ? ` · ${mk.address}` : "",
		            mk.detail ? ` · ${mk.detail}` : ""
		          ] }),
		          editingId === mk.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-edit-row", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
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
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: saveEdit, children: t("save") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: () => setEditingId(null), children: t("cancel") })
		          ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dcm-card-actions", children: [
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: () => flyToMarker(mk), children: t("placeLabel") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: () => startRoute(mk), children: t("route") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: () => startEdit(mk), children: t("edit") }),
		            mk.time && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", "data-on": mk.notify ? "1" : "0", onClick: () => toggleNotify(mk.id), children: mk.notify ? t("notifyOn") : t("notifyOff") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: () => shareToSession(mk), children: t("share") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip", onClick: () => toggleDone(mk.id), children: mk.done ? t("undo") : t("done") }),
		            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dcm-chip dcm-chip-danger", onClick: () => removeMarker(mk.id), children: t("delete") })
		          ] })
		        ] }, mk.id)) })
		      ] })
		    ] })
		  ] });
		}
		function CampusMapIcon({ size = 16, active = false }) {
		  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", style: { opacity: active ? 1 : 0.72 }, children: [
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3c-3 3-6 5.4-6 9a6 6 0 0 0 12 0c0-3.6-3-6-6-9Z" }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "12", cy: "12", r: "2.2" }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3v4" }),
		    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.5 5.5l3.4 2.6M16.5 5.5l-3.4 2.6" })
		  ] });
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
