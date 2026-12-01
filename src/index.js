/**
 * 校园 3D 地图 —— 宿主半。
 *
 * 职责：
 *   1) markers 持久化：$DSH_HOME/storages/campus-map/markers.json
 *   2) settings 持久化：$DSH_HOME/storages/campus-map/settings.json（校区/初始位置）
 *   3) 高德 Key 下发：/campus-map/api/amap（只读，密钥不进前端源码/仓库）
 *   4) 课表持久化：$DSH_HOME/storages/campus-map/timetable.json（课程 + 开学日 + 学期设置）
 *   5) 天气代理：/campus-map/api/weather（转发 Open-Meteo，带内存缓存，免 Key）
 *
 * 只 import node:*，不 import 任何 @deepseek-ai/*。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname } from 'node:path'

export const name = 'dsh-campus-map'
export const inject = ['webServer']

const BASE = '/campus-map/api'

/** Open-Meteo 免 Key，免费额度对个人课表够用。只取预报不落盘。 */
const WEATHER_ENDPOINT = 'https://api.open-meteo.com/v1/forecast'
const WEATHER_DAILY = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_probability_max',
  'wind_speed_10m_max',
].join(',')
const WEATHER_TTL_MS = 30 * 60 * 1000
const WEATHER_CACHE = new Map()

function resolveDshHome() {
  const fromEnv = process.env.DSH_HOME
  if (fromEnv && existsSync(fromEnv)) return fromEnv
  return join(homedir(), '.dsh')
}

function storeDir() { return join(resolveDshHome(), 'storages', 'campus-map') }
function storageFile(name) { return join(storeDir(), name) }

function readJson(file, fallback) {
  try {
    if (!existsSync(file)) return fallback
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch { return fallback }
}

function writeJson(file, payload) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(payload, null, 2), 'utf8')
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

function readBody(req) {
  return new Promise(resolve => {
    let raw = ''
    req.on('data', chunk => { raw += chunk })
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')) } catch { resolve({}) } })
    req.on('error', () => resolve({}))
  })
}

/** 一个 REST 式 JSON 资源路由：GET 读、POST 写。 */
function jsonResource(file, defaultPayload) {
  return async (req, res) => {
    try {
      if (req.method === 'GET') { sendJson(res, 200, readJson(file, defaultPayload)); return }
      if (req.method === 'POST' || req.method === 'PUT') {
        const body = await readBody(req)
        writeJson(file, body)
        sendJson(res, 200, { ok: true, ...body })
        return
      }
      sendJson(res, 405, { error: 'method not allowed' })
    } catch (error) {
      sendJson(res, 500, { error: String(error && error.message ? error.message : error) })
    }
  }
}

/**
 * 高德密钥只读路由。
 * 解析顺序：环境变量 > amap.json（与该目录下其它存储分离，避免被 settings 写入覆盖）。
 * 密钥只存在本机文件里，不会进仓库。
 */
function amapConfigResource(amapFile) {
  return async (req, res) => {
    if (req.method !== 'GET') { sendJson(res, 405, { error: 'method not allowed' }); return }
    const stored = readJson(amapFile, {})
    const key = process.env.AMAP_JS_KEY || (stored && stored.key) || ''
    const security = process.env.AMAP_SECURITY_JS_CODE || (stored && stored.security) || ''
    sendJson(res, 200, { configured: Boolean(key && security), key, security })
  }
}

/**
 * 天气代理：按经纬度拉未来 N 天预报。
 *
 * 为什么放宿主半而不是浏览器直接 fetch：
 *   1) 跨域与 Referer 限制绕不过去（Open-Meteo 没开 CORS 预检问题，但代理能统一缓存）；
 *   2) 同一份预报给同一天的所有课复用，30 分钟内不再打外网；
 *   3) 断网时返回 { ok:false }，前端退回「暂无预报」，不影响课表本身。
 *
 * 坐标用 GCJ-02（高德网格）。Open-Meteo 是按 WGS-84 收的，差一两百米对
 * 天气格点（几公里一个）没有影响，所以不做坐标系转换——转了反而多一次近似。
 */
function weatherResource() {
  return async (req, res) => {
    try {
      if (req.method !== 'GET') { sendJson(res, 405, { error: 'method not allowed' }); return }
      const url = new URL(req.url, 'http://localhost')
      const lat = Number(url.searchParams.get('lat'))
      const lng = Number(url.searchParams.get('lng'))
      const days = Math.min(7, Math.max(1, Number(url.searchParams.get('days')) || 7))
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        sendJson(res, 400, { ok: false, error: '缺少或非法的 lat / lng' })
        return
      }

      const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)},${days}`
      const hit = WEATHER_CACHE.get(cacheKey)
      if (hit && Date.now() - hit.at < WEATHER_TTL_MS) { sendJson(res, 200, hit.payload); return }

      const target = new URL(WEATHER_ENDPOINT)
      target.searchParams.set('latitude', String(lat))
      target.searchParams.set('longitude', String(lng))
      target.searchParams.set('daily', WEATHER_DAILY)
      target.searchParams.set('hourly', 'temperature_2m,weather_code,precipitation_probability')
      target.searchParams.set('timezone', 'Asia/Shanghai')
      target.searchParams.set('forecast_days', String(days))

      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 8000)
      let raw
      try {
        const upstream = await fetch(target, { signal: controller.signal })
        if (!upstream.ok) throw new Error(`上游返回 ${upstream.status}`)
        raw = await upstream.json()
      } finally {
        clearTimeout(timer)
      }

      const hourly = raw && raw.hourly && Array.isArray(raw.hourly.time) ? raw.hourly.time : []
      const byDate = new Map()
      for (let i = 0; i < hourly.length; i += 1) {
        const stamp = hourly[i]
        if (typeof stamp !== 'string' || stamp.length < 13) continue
        const date = stamp.slice(0, 10)
        const hour = Number(stamp.slice(11, 13))
        if (!byDate.has(date)) byDate.set(date, [])
        byDate.get(date).push({
          h: hour,
          t: raw.hourly.temperature_2m ? raw.hourly.temperature_2m[i] : null,
          code: raw.hourly.weather_code ? raw.hourly.weather_code[i] : null,
          pop: raw.hourly.precipitation_probability ? raw.hourly.precipitation_probability[i] : null,
        })
      }

      const daily = raw && raw.daily ? raw.daily : {}
      const dates = Array.isArray(daily.time) ? daily.time : []
      const daysOut = {}
      dates.forEach((date, i) => {
        daysOut[date] = {
          tmin: daily.temperature_2m_min ? daily.temperature_2m_min[i] : null,
          tmax: daily.temperature_2m_max ? daily.temperature_2m_max[i] : null,
          code: daily.weather_code ? daily.weather_code[i] : null,
          pop: daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : null,
          wind: daily.wind_speed_10m_max ? daily.wind_speed_10m_max[i] : null,
          hourly: byDate.get(date) || [],
        }
      })

      const payload = {
        ok: true,
        source: 'open-meteo',
        fetchedAt: Date.now(),
        timezone: raw.timezone || 'Asia/Shanghai',
        days: daysOut,
      }
      WEATHER_CACHE.set(cacheKey, { at: Date.now(), payload })
      sendJson(res, 200, payload)
    } catch (error) {
      sendJson(res, 200, {
        ok: false,
        error: String(error && error.message ? error.message : error),
        hint: '天气只影响备注里的提示，课表与行程本身不受影响',
      })
    }
  }
}

export function apply(ctx) {
  const disposers = []
  const markersFile = storageFile('markers.json')
  const settingsFile = storageFile('settings.json')
  const amapFile = storageFile('amap.json')
  const timetableFile = storageFile('timetable.json')

  disposers.push(ctx.webServer.register({
    kind: 'exact',
    path: `${BASE}/markers`,
    handler: jsonResource(markersFile, { version: 1, markers: [] }),
  }))

  disposers.push(ctx.webServer.register({
    kind: 'exact',
    path: `${BASE}/settings`,
    handler: jsonResource(settingsFile, { version: 1, campuses: [], home: null }),
  }))

  disposers.push(ctx.webServer.register({
    kind: 'exact',
    path: `${BASE}/amap`,
    handler: amapConfigResource(amapFile),
  }))

  // 课表：courses 是解析后的课程列表，termStart 是第 1 周周一，updatedAt 用来提示「课表可能过期」
  disposers.push(ctx.webServer.register({
    kind: 'exact',
    path: `${BASE}/timetable`,
    handler: jsonResource(timetableFile, {
      version: 1,
      termStart: '',
      termName: '',
      courses: [],
      days: 14,
      updatedAt: 0,
    }),
  }))

  disposers.push(ctx.webServer.register({
    kind: 'exact',
    path: `${BASE}/weather`,
    handler: weatherResource(),
  }))

  ctx.effect(() => () => {
    for (const dispose of disposers) { try { dispose() } catch { /* ignore */ } }
  }, 'campus-map: routes')
}
