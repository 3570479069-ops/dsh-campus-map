#!/usr/bin/env node
/**
 * 安装 dsh-campus-map 到 DSH desktop profile：
 *   ① 软链 packages 到 profile/node_modules（失败回退复制）
 *   ② 在 cordis.patch.yml 追加 insert 段（幂等）
 */
import { existsSync, readFileSync, writeFileSync, symlinkSync, unlinkSync, lstatSync, mkdirSync, copyFileSync, readdirSync, realpathSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))
const DSH_HOME = process.env.DSH_HOME && existsSync(process.env.DSH_HOME) ? process.env.DSH_HOME : join(homedir(), '.dsh')
const PROFILE = process.env.DSH_PROFILE || 'desktop'
const PROFILE_DIR = join(DSH_HOME, 'profiles', PROFILE)
const NODE_MODULES = join(PROFILE_DIR, 'node_modules')
const PATCH_FILE = join(PROFILE_DIR, 'cordis.patch.yml')
const NAME = 'dsh-campus-map'
const ROW_ID = 'campus-map'

const uninstall = process.argv.includes('--uninstall')

function normalize(v) { return String(v).replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase() }
function fail(msg) { console.error('error: ' + msg); process.exit(1) }

if (!existsSync(PROFILE_DIR)) fail(`profile not found: ${PROFILE_DIR}\n  (先启动一次 DSH 生成 profile)`)

// ── 1. 软链 ────────────────────────────────────────────────────────────
mkdirSync(NODE_MODULES, { recursive: true })
const target = join(NODE_MODULES, NAME)
const source = ROOT

function linkState(p) {
  try { return lstatSync(p).isSymbolicLink() ? 'linked' : 'exists' } catch { return 'absent' }
}

if (uninstall) {
  const st = linkState(target)
  if (st === 'linked') { unlinkSync(target); console.log('  − unlinked ' + NAME) }
  else console.log('  · skipped ' + NAME + ' (' + st + ')')
} else {
  const st = linkState(target)
  if (st === 'linked') {
    let cur = ''
    try { cur = realpathSync(target) } catch { cur = '' }
    if (normalize(cur) !== normalize(source)) console.log('  ! already linked elsewhere: ' + cur)
    else console.log('  · linked already ' + NAME)
  } else if (st === 'exists') {
    console.log('  ! exists as real dir; leaving alone')
  } else {
    try {
      symlinkSync(source, target, 'junction')
      console.log('  + linked ' + NAME)
    } catch (e) {
      console.log('  ~ symlink failed (' + e.code + '); copying')
      copyDir(source, target)
      console.log('  + copied ' + NAME)
    }
  }
}

function copyDir(from, to) {
  mkdirSync(to, { recursive: true })
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const s = join(from, entry.name), d = join(to, entry.name)
    if (entry.isDirectory()) copyDir(s, d)
    else copyFileSync(s, d)
  }
}

// ── 2. cordis.patch.yml ────────────────────────────────────────────────
const MARKER = '# >>> dsh-campus-map'
const END = '# <<< dsh-campus-map'
let patch = existsSync(PATCH_FILE) ? readFileSync(PATCH_FILE, 'utf8') : ''

function stripManaged(text) {
  const s = text.indexOf(MARKER)
  if (s < 0) return text
  const e = text.indexOf(END)
  if (e < 0) return text.slice(0, s).replace(/\s+$/, '') + '\n'
  return (text.slice(0, s) + text.slice(e + END.length)).replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '') + '\n'
}

const cleaned = stripManaged(patch)

if (uninstall) {
  if (cleaned !== patch) {
    const bak = PATCH_FILE + '.bak-campus-' + new Date().toISOString().replace(/[:.]/g, '-')
    copyFileSync(PATCH_FILE, bak)
    writeFileSync(PATCH_FILE, cleaned)
    console.log('  − removed rows (backup ' + bak + ')')
  } else console.log('  · no rows found')
} else {
  const block = [
    '', MARKER,
    '- insert:', `    - id: ${ROW_ID}`, `      name: ${NAME}`, END, '',
  ].join('\n')
  const next = cleaned.replace(/\s+$/, '\n') + block
  if (next !== patch) {
    const bak = PATCH_FILE + '.bak-campus-' + new Date().toISOString().replace(/[:.]/g, '-')
    if (existsSync(PATCH_FILE)) copyFileSync(PATCH_FILE, bak)
    writeFileSync(PATCH_FILE, next)
    console.log('  + wrote patch rows')
  } else console.log('  · patch rows already present')
}

console.log(uninstall ? '\n卸载完成，重启 DSH 生效' : '\n安装完成：重启 DSH + 硬刷新浏览器 (Ctrl+Shift+R)')
