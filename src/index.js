/**
 * 校园 3D 地图 —— 宿主半。
 *
 * 职责：
 *   1) markers 持久化：$DSH_HOME/storages/campus-map/markers.json
 *   2) settings 持久化：$DSH_HOME/storages/campus-map/settings.json（校区/初始位置）
 *   3) 高德 Key 下发：/campus-map/api/amap（只读，密钥不进前端源码/仓库）
 *
 * 只 import node:*，不 import 任何 @deepseek-ai/*。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname } from 'node:path'

export const name = 'dsh-campus-map'
export const inject = ['webServer']

const BASE = '/campus-map/api'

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
 * 解析顺序：环境变量 > settings.json 的 amap 字段。
 * 前端拿到的只是「能不能用」和 key 本身，不会落盘到仓库。
 */
function amapConfigResource(settingsFile) {
  return async (req, res) => {
    if (req.method !== 'GET') { sendJson(res, 405, { error: 'method not allowed' }); return }
    const settings = readJson(settingsFile, {})
    const stored = settings && typeof settings.amap === 'object' && settings.amap ? settings.amap : {}
    const key = process.env.AMAP_JS_KEY || stored.key || ''
    const security = process.env.AMAP_SECURITY_JS_CODE || stored.security || ''
    sendJson(res, 200, { configured: Boolean(key && security), key, security })
  }
}

export function apply(ctx) {
  const disposers = []
  const markersFile = storageFile('markers.json')
  const settingsFile = storageFile('settings.json')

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
    handler: amapConfigResource(settingsFile),
  }))

  ctx.effect(() => () => {
    for (const dispose of disposers) { try { dispose() } catch { /* ignore */ } }
  }, 'campus-map: routes')
}
