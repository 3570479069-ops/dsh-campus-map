/**
 * 课表视图：导入 → 解析 → 编辑 → 生成上课行程。
 *
 * 自成一个组件，只管课表本身；生成出来的标记通过 onGenerate 交给主面板，
 * 与地图/提醒共用同一份 markers.json。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { matchPlace } from './places.js'
import {
  WEEKDAY_NAMES, buildClassMarkers, fmtClock, fmtDate, mondayOf,
  parseTimetableAny, weekLabel,
} from './timetable.js'

const TIMETABLE_API = '/campus-map/api/timetable'
const WEATHER_API = '/campus-map/api/weather'

const SAMPLE = `# 每行一节课，字段用空格隔开即可
# 格式：周几 时间 课程名 教室 教师 周次 教材：xxx
周一 08:00-09:40 高等数学 博文馆302 张老师 1-16周 教材：高等数学（上册）、习题册
周一 10:00-11:40 大学英语 博学楼B201 李老师 1-16周
周二 第3-4节 工程力学 机电楼401 王老师 3-8周 教材：工程力学
周三 14:00-15:40 智能制造导论 实验楼105 单周
周四 19:00-20:40 马克思主义基本原理 教学楼C103 1-8周（双）
`

function todayISO() { return fmtDate(new Date()) }

function blankCourse() {
  return {
    id: `crs-${Date.now().toString(36)}`,
    name: '', teacher: '', room: '', place: '',
    weekday: 1, sh: 8, sm: 0, eh: 9, em: 40,
    start: '08:00', end: '09:40',
    weeks: { start: 1, end: 20, parity: 'all' },
    books: [],
    lng: null, lat: null, placeName: '',
  }
}

export function TimetableView({ t, campus, onGenerate, onToast }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [importOpen, setImportOpen] = useState(false)
  const [importText, setImportText] = useState('')
  const [parseInfo, setParseInfo] = useState(null)
  const [editingId, setEditingId] = useState('')
  const [editDraft, setEditDraft] = useState(null)
  const saveTimer = useRef(null)
  const [saveState, setSaveState] = useState('idle')

  const toast = useCallback((m) => { if (onToast) onToast(m) }, [onToast])

  /* ── 读写 ─────────────────────────────────────── */
  useEffect(() => {
    let alive = true
    fetch(TIMETABLE_API)
      .then(r => r.json())
      .then(d => {
        if (!alive) return
        const base = {
          version: 1, termStart: '', termName: '', courses: [], days: 14, updatedAt: 0,
          ...(d && typeof d === 'object' ? d : {}),
        }
        if (!Array.isArray(base.courses)) base.courses = []
        if (!base.termStart) base.termStart = mondayOf(todayISO())
        setData(base)
      })
      .catch(() => {
        if (!alive) return
        setData({ version: 1, termStart: mondayOf(todayISO()), termName: '', courses: [], days: 14, updatedAt: 0 })
      })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  const persist = useCallback((next) => {
    setData(next)
    setSaveState('pending')
    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(async () => {
      try {
        await fetch(TIMETABLE_API, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...next, updatedAt: Date.now() }),
        })
        setSaveState('saved')
        window.setTimeout(() => setSaveState('idle'), 1600)
      } catch { setSaveState('error') }
    }, 260)
  }, [])

  useEffect(() => () => { if (saveTimer.current) window.clearTimeout(saveTimer.current) }, [])

  /* ── 导入 ─────────────────────────────────────── */
  /** 读一个本地 .ics/.txt/.json 文件塞进输入框，不直接提交。 */
  const readFile = useCallback((file) => {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { toast(t('ttFileTooBig')); return }
    const reader = new FileReader()
    reader.onload = () => {
      setImportText(String(reader.result || ''))
      setParseInfo(null)
      toast(t('ttFileLoaded')(file.name))
    }
    reader.onerror = () => toast(t('ttFileFailed'))
    reader.readAsText(file, 'utf-8')
  }, [toast, t])

  const handleFile = useCallback((e) => {
    const file = e.target && e.target.files && e.target.files[0]
    readFile(file)
    if (e.target) e.target.value = ''
  }, [readFile])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    if (e.currentTarget) e.currentTarget.dataset.hot = '0'
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]
    readFile(file)
  }, [readFile])

  const doParse = useCallback(() => {
    const termStart = data.termStart || mondayOf(todayISO())
    const r = parseTimetableAny(importText, { termStart })
    setParseInfo({ ...r, termStart })
  }, [importText, data])

  const applyImport = useCallback(() => {
    if (!parseInfo || !parseInfo.courses.length) return
    const existing = new Map(data.courses.map(c => [c.id, c]))
    const merged = data.courses.slice()
    let overwritten = 0
    for (const c of parseInfo.courses) {
      const old = existing.get(c.id)
      if (old) {
        // 保留用户手动补过的教材：新导入没带书时不要清空
        Object.assign(old, { ...c, books: (c.books && c.books.length) ? c.books : old.books })
        overwritten += 1
      } else merged.push(c)
    }
    persist({ ...data, courses: merged })
    setImportOpen(false)
    setImportText('')
    const n = parseInfo.courses.length
    setParseInfo(null)
    toast(overwritten > 0 ? t('ttImportedMixed')(n - overwritten, overwritten) : t('ttImported')(n))
  }, [parseInfo, data, persist, toast, t])

  /* ── 课程编辑 ─────────────────────────────────── */
  const startEdit = useCallback((course) => {
    setEditingId(course.id)
    setEditDraft({
      ...course,
      booksText: (course.books || []).join('、'),
      startText: fmtClock(course.sh, course.sm),
      endText: fmtClock(course.eh, course.em),
    })
  }, [])

  const cancelEdit = useCallback(() => { setEditingId(''); setEditDraft(null) }, [])

  const saveEdit = useCallback(() => {
    if (!editDraft) return
    const name = String(editDraft.name || '').trim()
    if (!name) { toast(t('ttNeedName')); return }
    const pick = (text, dh, dm) => {
      const m = /^(\d{1,2})\s*[:：]\s*(\d{1,2})$/.exec(String(text || '').trim())
      if (!m) return { h: dh, m: dm }
      const h = Number(m[1]); const mi = Number(m[2])
      return (h < 24 && mi < 60) ? { h, m: mi } : { h: dh, m: dm }
    }
    const st = pick(editDraft.startText, editDraft.sh, editDraft.sm)
    const et = pick(editDraft.endText, editDraft.eh, editDraft.em)
    const books = String(editDraft.booksText || '')
      .split(/[、,，;；/|]+/).map(x => x.trim()).filter(Boolean)
    const course = {
      ...editDraft,
      name,
      sh: st.h, sm: st.m, eh: et.h, em: et.m,
      start: fmtClock(st.h, st.m), end: fmtClock(et.h, et.m),
      books,
      weeks: editDraft.weeks || { start: 1, end: 20, parity: 'all' },
    }
    delete course.booksText; delete course.startText; delete course.endText
    const idx = data.courses.findIndex(c => c.id === course.id)
    const next = data.courses.slice()
    if (idx >= 0) next[idx] = course
    else next.push(course)
    persist({ ...data, courses: next })
    cancelEdit()
  }, [editDraft, data, persist, cancelEdit, toast, t])

  const removeCourse = useCallback((id) => {
    if (!window.confirm(t('ttConfirmRemove'))) return
    persist({ ...data, courses: data.courses.filter(c => c.id !== id) })
  }, [data, persist, t])

  const addCourse = useCallback(() => {
    const c = blankCourse()
    persist({ ...data, courses: [...data.courses, c] })
    startEdit(c)
  }, [data, persist, startEdit])

  /* ── 生成行程 ─────────────────────────────────── */
  const generate = useCallback(async () => {
    if (!data || !data.courses.length) { toast(t('ttNoCourse')); return }
    if (!data.termStart) { toast(t('ttNeedTerm')); return }
    setBusy(t('ttGenerating'))
    const days = Math.max(1, Math.min(60, Number(data.days) || 14))
    const resolved = data.courses.map(c => {
      const p = matchPlace(c.place || c.room || '')
      return p ? { ...c, lng: p.lng, lat: p.lat, placeName: p.name } : c
    })
    const center = campus ? { lng: campus.center[0], lat: campus.center[1] } : null

    let weather = null
    if (center) {
      try {
        const url = `${WEATHER_API}?lat=${center.lat}&lng=${center.lng}&days=${Math.min(7, days)}`
        const d = await (await fetch(url)).json()
        if (d && d.ok && d.days) weather = d.days
      } catch { weather = null }
    }

    const list = buildClassMarkers({
      courses: resolved,
      termStart: data.termStart,
      fromDate: todayISO(),
      days,
      weather,
      fallback: center,
      now: Date.now() - 60 * 1000,
    })
    if (!list.length) { setBusy(''); toast(t('ttNoResult')); return }

    try {
      const res = await onGenerate(list)
      setBusy('')
      const added = res && Number.isFinite(res.added) ? res.added : list.length
      const total = res && Number.isFinite(res.total) ? res.total : list.length
      if (added === 0) toast(t('ttNoChange')(total))
      else if (weather) toast(t('ttGeneratedWx')(added, total))
      else toast(t('ttGenerated')(added, total))
    } catch {
      setBusy('')
      toast(t('ttGenerateFailed'))
    }
  }, [data, campus, onGenerate, toast, t])

  const sorted = useMemo(() => {
    if (!data) return []
    return data.courses.slice().sort((a, b) => (a.weekday - b.weekday) || (a.sh - b.sh) || (a.sm - b.sm))
  }, [data])

  /* ── 渲染 ─────────────────────────────────────── */
  if (loading || !data) {
    return <div className="dcm-tt"><div className="dcm-empty">{t('ttLoading')}</div></div>
  }

  return (
    <div className="dcm-tt">
      <div className="dcm-tt-head">
        <div className="dcm-tt-term">
          <label className="dcm-tt-label">{t('ttTermStart')}</label>
          <input className="dcm-edit-input dcm-tt-date" type="date" value={data.termStart || ''}
            onChange={(e) => persist({ ...data, termStart: e.target.value })} />
        </div>
        <div className="dcm-tt-term">
          <label className="dcm-tt-label">{t('ttDays')}</label>
          <input className="dcm-edit-input dcm-tt-num" type="number" min="1" max="60"
            value={data.days || 14}
            onChange={(e) => persist({ ...data, days: Math.max(1, Math.min(60, Number(e.target.value) || 14)) })} />
        </div>
        <div className="dcm-tt-actions">
          <span className="dcm-tt-save" data-state={saveState}>
            {saveState === 'pending' ? t('ttSaving') : saveState === 'saved' ? t('ttSaved') : saveState === 'error' ? t('ttSaveFailed') : ''}
          </span>
          <button className="dcm-btn" type="button" onClick={() => { setImportOpen(true); setParseInfo(null) }}>
            {t('ttImport')}
          </button>
          <button className="dcm-btn dcm-btn-primary" type="button" onClick={generate} disabled={!!busy}>
            {busy || t('ttGenerate')}
          </button>
        </div>
      </div>

      <div className="dcm-tt-hint">{t('ttHint')}</div>

      <div className="dcm-tt-list">
        {sorted.length === 0 && <div className="dcm-empty">{t('ttEmpty')}</div>}
        {sorted.map(c => {
          const editing = editingId === c.id && editDraft
          if (editing) {
            return (
              <div className="dcm-card dcm-tt-card" data-kind="trip" key={c.id}>
                <div className="dcm-tt-form">
                  <input className="dcm-edit-input" value={editDraft.name} placeholder={t('ttCourseName')}
                    onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} />
                  <div className="dcm-tt-form-row">
                    <select className="dcm-select dcm-tt-sel" value={editDraft.weekday}
                      onChange={(e) => setEditDraft({ ...editDraft, weekday: Number(e.target.value) })}>
                      {[1, 2, 3, 4, 5, 6, 7].map(d => <option key={d} value={d}>{WEEKDAY_NAMES[d]}</option>)}
                    </select>
                    <input className="dcm-edit-input dcm-tt-clock" value={editDraft.startText} placeholder="08:00"
                      onChange={(e) => setEditDraft({ ...editDraft, startText: e.target.value })} />
                    <span className="dcm-tt-dash">-</span>
                    <input className="dcm-edit-input dcm-tt-clock" value={editDraft.endText} placeholder="09:40"
                      onChange={(e) => setEditDraft({ ...editDraft, endText: e.target.value })} />
                  </div>
                  <div className="dcm-tt-form-row">
                    <input className="dcm-edit-input" value={editDraft.room} placeholder={t('ttRoom')}
                      onChange={(e) => setEditDraft({ ...editDraft, room: e.target.value })} />
                    <input className="dcm-edit-input" value={editDraft.teacher} placeholder={t('ttTeacher')}
                      onChange={(e) => setEditDraft({ ...editDraft, teacher: e.target.value })} />
                  </div>
                  <div className="dcm-tt-form-row">
                    <input className="dcm-edit-input dcm-tt-num" type="number" min="1" max="30"
                      value={editDraft.weeks.start}
                      onChange={(e) => setEditDraft({ ...editDraft, weeks: { ...editDraft.weeks, start: Number(e.target.value) || 1 } })} />
                    <span className="dcm-tt-dash">-</span>
                    <input className="dcm-edit-input dcm-tt-num" type="number" min="1" max="30"
                      value={editDraft.weeks.end}
                      onChange={(e) => setEditDraft({ ...editDraft, weeks: { ...editDraft.weeks, end: Number(e.target.value) || 1 } })} />
                    <select className="dcm-select dcm-tt-sel" value={editDraft.weeks.parity || 'all'}
                      onChange={(e) => setEditDraft({ ...editDraft, weeks: { ...editDraft.weeks, parity: e.target.value } })}>
                      <option value="all">{t('ttParityAll')}</option>
                      <option value="odd">{t('ttParityOdd')}</option>
                      <option value="even">{t('ttParityEven')}</option>
                    </select>
                  </div>
                  <input className="dcm-edit-input" value={editDraft.booksText} placeholder={t('ttBooksPh')}
                    onChange={(e) => setEditDraft({ ...editDraft, booksText: e.target.value })} />
                  <div className="dcm-card-actions">
                    <button className="dcm-chip" type="button" onClick={saveEdit}>{t('save')}</button>
                    <button className="dcm-chip" type="button" onClick={cancelEdit}>{t('cancel')}</button>
                  </div>
                </div>
              </div>
            )
          }
          return (
            <div className="dcm-card dcm-tt-card" data-kind="trip" key={c.id}>
              <div className="dcm-card-top">
                <span className="dcm-card-icon"><span className="dcm-tt-dow">{WEEKDAY_NAMES[c.weekday]}</span></span>
                <div className="dcm-card-name" title={c.name}>{c.name}</div>
                <span className="dcm-badge" data-kind="trip">{fmtClock(c.sh, c.sm)}-{fmtClock(c.eh, c.em)}</span>
              </div>
              <div className="dcm-card-meta">
                <div className="dcm-meta-row"><span>{c.room || t('ttNoRoom')}{c.teacher ? ` · ${c.teacher}` : ''}</span></div>
                <div className="dcm-meta-row"><span>{weekLabel(c.weeks)}</span></div>
                <div className="dcm-meta-row"><span>{t('ttBooks')}：{c.books && c.books.length ? c.books.join('、') : t('ttNoBooks')}</span></div>
              </div>
              <div className="dcm-card-actions">
                <button className="dcm-chip" type="button" onClick={() => startEdit(c)}>{t('edit')}</button>
                <button className="dcm-chip dcm-chip-danger" type="button" onClick={() => removeCourse(c.id)}>{t('delete')}</button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="dcm-tt-foot">
        <button className="dcm-btn" type="button" onClick={addCourse}>+ {t('ttAddCourse')}</button>
        <span className="dcm-tt-count">{t('ttCount')(sorted.length)}</span>
      </div>

      {importOpen && (
        <div className="dcm-modal-mask">
          <div className="dcm-modal">
            <div className="dcm-modal-head">
              <span>{t('ttImportTitle')}</span>
              <button className="dcm-collapse-btn" type="button" onClick={() => setImportOpen(false)}>✕</button>
            </div>
            <div className="dcm-modal-body">
              <div className="dcm-modal-tip">{t('ttImportTip')}</div>
              <label className="dcm-dropzone"
                onDragOver={(e) => { e.preventDefault(); e.currentTarget.dataset.hot = '1' }}
                onDragLeave={(e) => { e.currentTarget.dataset.hot = '0' }}
                onDrop={handleDrop}>
                <input type="file" accept=".ics,.txt,.json,text/calendar,text/plain,application/json"
                  style={{ display: 'none' }} onChange={handleFile} />
                <span className="dcm-dropzone-text">{t('ttDropFile')}</span>
              </label>
              <textarea className="dcm-textarea" value={importText} spellCheck={false}
                placeholder={SAMPLE} onChange={(e) => { setImportText(e.target.value); setParseInfo(null) }} />
              <div className="dcm-modal-actions">
                <button className="dcm-btn" type="button" onClick={() => setImportText(SAMPLE)}>{t('ttFillSample')}</button>
                <button className="dcm-btn" type="button" onClick={() => setImportOpen(false)}>{t('cancel')}</button>
                <button className="dcm-btn dcm-btn-primary" type="button" onClick={doParse} disabled={!importText.trim()}>
                  {t('ttParse')}
                </button>
              </div>

              {parseInfo && (
                <div className="dcm-parse">
                  <div className="dcm-parse-sum">{t('ttParsed')(parseInfo.courses.length, parseInfo.format || 'text')}</div>
                  {parseInfo.errors && parseInfo.errors.length > 0 && (
                    <div className="dcm-parse-err">
                      {parseInfo.errors.slice(0, 8).map((e, i) => <div key={i}>{e}</div>)}
                      {parseInfo.errors.length > 8 && <div>… {t('ttMoreErrors')(parseInfo.errors.length - 8)}</div>}
                    </div>
                  )}
                  {parseInfo.courses.length > 0 && (
                    <div className="dcm-parse-list">
                      {parseInfo.courses.slice(0, 30).map(c => (
                        <div className="dcm-parse-item" key={c.id}>
                          <span className="dcm-parse-dow">{WEEKDAY_NAMES[c.weekday]}</span>
                          <span className="dcm-parse-name">{c.name}</span>
                          <span className="dcm-parse-meta">{c.start}-{c.end}</span>
                          <span className="dcm-parse-meta">{weekLabel(c.weeks)}</span>
                          <span className="dcm-parse-meta">{c.room}</span>
                          {c.books.length > 0 && <span className="dcm-parse-book">📚 {c.books.join('、')}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {parseInfo.courses.length > 0 && (
                    <div className="dcm-modal-actions">
                      <button className="dcm-btn dcm-btn-primary" type="button" onClick={applyImport}>
                        {t('ttApply')(parseInfo.courses.length)}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
