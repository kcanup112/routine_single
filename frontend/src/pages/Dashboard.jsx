import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Typography, Box, IconButton, Chip, Tooltip, Avatar, Button, Select, MenuItem } from '@mui/material'
import {
  ChevronLeft,
  ChevronRight,
  Close,
  EventNote as EventNoteIcon,
  CalendarMonth as CalendarIcon,
  School,
  Person as PersonIcon,
  MenuBook,
  TableChart,
} from '@mui/icons-material'
import { calendarService, classService, dayService, periodService, teacherService, subjectService, classRoutineService, departmentService } from '../services'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns'
import { adToBS, formatBSDate, englishToNepaliNumber } from '../utils/nepaliCalendar'
import { useAuth } from '../contexts/AuthContext'

const eventTypeOptions = [
  { value: 'holiday', label: 'Holiday', color: '#e53935' },
  { value: 'exam', label: 'Exam', color: '#f59e0b' },
  { value: 'event', label: 'Event', color: '#1976d2' },
  { value: 'deadline', label: 'Deadline', color: '#9333ea' },
  { value: 'meeting', label: 'Meeting', color: '#10b981' },
  { value: 'welcome_farewell', label: 'Welcome & Farewell', color: '#ec4899' },
  { value: 'orientation', label: 'Orientation', color: '#06b6d4' },
  { value: 'sports', label: 'Sports Week', color: '#84cc16' },
  { value: 'tour', label: 'Educational Tour', color: '#8b5cf6' },
  { value: 'class_test', label: 'Class Test', color: '#f97316' },
  { value: 'conference', label: 'Conference', color: '#0891b2' },
  { value: 'exhibition', label: 'Exhibition', color: '#a855f7' },
]

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const toMinutes = (t) => {
  if (!t) return null
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

// For one class: find the period slot containing `nowMinutes` (current) and the
// next upcoming slot that actually has a class (next). Handles multi-period spans.
function getCurrentNext(entries, classPeriods, periodById, nowMinutes) {
  const map = {}
  for (const e of entries) {
    const p = periodById[e.period_id]
    if (!p) continue
    const span = e.num_periods || 1
    for (let i = 0; i < span; i++) {
      const target = classPeriods.find(op => op.period_number === p.period_number + i)
      if (target && !map[target.id]) map[target.id] = { entry: e, isContinuation: i > 0 }
    }
  }
  let current = null
  for (const p of classPeriods) {
    const s = toMinutes(p.start_time)
    const en = toMinutes(p.end_time)
    if (s !== null && en !== null && nowMinutes >= s && nowMinutes < en) {
      current = { period: p, cell: map[p.id] }
      break
    }
  }
  let next = null
  for (const p of classPeriods) {
    const s = toMinutes(p.start_time)
    if (s !== null && s > nowMinutes && map[p.id]?.entry) {
      next = { period: p, cell: map[p.id] }
      break
    }
  }
  // Day bounds — used to show "Starts at …" / "Day ended at …" outside class hours
  let dayStart = null
  let dayEnd = null
  for (const p of classPeriods) {
    const s = toMinutes(p.start_time)
    const en = toMinutes(p.end_time)
    if (s !== null && (dayStart === null || s < dayStart)) dayStart = s
    if (en !== null && (dayEnd === null || en > dayEnd)) dayEnd = en
  }
  let dayState = 'during'
  if (dayStart !== null && nowMinutes < dayStart) dayState = 'before'
  else if (dayEnd !== null && nowMinutes >= dayEnd) dayState = 'after'
  return { current, next, dayState, dayStart, dayEnd }
}

const fmtMin = (m) => {
  if (m === null || m === undefined) return ''
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

function GlancePeriodCell({ cell, kind, teacherById, dayState, dayStart, dayEnd }) {
  const entry = cell?.cell?.entry
  const isCont = cell?.cell?.isContinuation
  const isBreak = entry?.group === 'BREAK' || entry?.group === 'LC'
  const isLab = !isBreak && Boolean(entry && (entry.is_lab || entry.is_half_lab))
  const time = cell?.period ? `${(cell.period.start_time || '').substring(0, 5)}–${(cell.period.end_time || '').substring(0, 5)}` : ''
  const idleText = kind !== 'current'
    ? 'No more classes today'
    : dayState === 'before'
      ? `Starts at ${fmtMin(dayStart)}`
      : dayState === 'after'
        ? `Day ended at ${fmtMin(dayEnd)}`
        : 'No class in progress'

  return (
    <Box sx={{
      p: 1.25,
      borderRadius: '12px',
      border: kind === 'current' && cell ? '1px solid #2d6a6f66' : '1px solid #e8edf2',
      backgroundColor: kind === 'current' && cell ? '#f0fafa' : '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      gap: 0.25,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {kind === 'current' && cell && (
        <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: '#2d6a6f' }} />
      )}
      {!cell ? (
        <Typography variant="caption" sx={{ color: '#b0bec5', fontSize: '0.65rem' }}>
          {idleText}
        </Typography>
      ) : entry && !isCont ? (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
            <Typography variant="body2" sx={{ fontWeight: 700, color: isBreak ? '#64748b' : '#1a2332', fontSize: '0.75rem', lineHeight: 1.2 }}>
              {isBreak ? (entry.group === 'LC' ? 'Library Consultation' : 'Break') : (entry.subject?.name || '—')}
            </Typography>
            {isLab && (
              <Chip label="LAB" size="small" sx={{ height: 14, fontSize: '0.48rem', fontWeight: 800, backgroundColor: '#8b5cf620', color: '#7c3aed', '& .MuiChip-label': { px: 0.5 } }} />
            )}
          </Box>
          {entry.lead_teacher_id && !isBreak && (
            <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.6rem' }}>
              {teacherById[entry.lead_teacher_id]?.name}
            </Typography>
          )}
          <Typography variant="caption" sx={{ color: '#a0aec0', fontSize: '0.58rem', fontVariantNumeric: 'tabular-nums' }}>
            {time}
          </Typography>
        </>
      ) : isCont ? (
        <>
          <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.65rem', fontStyle: 'italic' }}>
            cont. {entry.subject?.name}
          </Typography>
          <Typography variant="caption" sx={{ color: '#a0aec0', fontSize: '0.58rem', fontVariantNumeric: 'tabular-nums' }}>{time}</Typography>
        </>
      ) : (
        <>
          <Typography variant="caption" sx={{ color: '#b0bec5', fontSize: '0.65rem' }}>Free period</Typography>
          <Typography variant="caption" sx={{ color: '#a0aec0', fontSize: '0.58rem', fontVariantNumeric: 'tabular-nums' }}>{time}</Typography>
        </>
      )}
    </Box>
  )
}

function useCountUp(target, duration = 900) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!target) { setVal(0); return undefined }
    let raf
    let start
    const step = (ts) => {
      if (!start) start = ts
      const t = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setVal(Math.round(eased * target))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return val
}

function StatCard({ icon, label, value, color }) {
  const display = useCountUp(value)
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.5, borderRadius: '12px', background: '#ffffff', border: '1px solid #e8edf2' }}>
      <Box sx={{ width: 34, height: 34, borderRadius: '10px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1a2332', fontSize: '1.15rem', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>
          {display}
        </Typography>
        <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.62rem', fontWeight: 600 }}>
          {label}
        </Typography>
      </Box>
    </Box>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [events, setEvents] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [rightPanelOpen, setRightPanelOpen] = useState(() => {
    try { return localStorage.getItem('dash_calendar_panel') !== '0' } catch { return true }
  })

  useEffect(() => {
    try { localStorage.setItem('dash_calendar_panel', rightPanelOpen ? '1' : '0') } catch { /* ignore */ }
  }, [rightPanelOpen])

  useEffect(() => {
    fetchCalendarEvents()
  }, [currentMonth])

  // ── Today at a Glance (live class timeline) ───────────────────────────────
  const [glanceClasses, setGlanceClasses] = useState([])
  const [glanceDays, setGlanceDays] = useState([])
  const [glancePeriods, setGlancePeriods] = useState([])
  const [glanceTeachers, setGlanceTeachers] = useState([])
  const [glanceDepartments, setGlanceDepartments] = useState([])
  const [allEntries, setAllEntries] = useState([])
  const [deptFilter, setDeptFilter] = useState(null)
  const [glanceError, setGlanceError] = useState(false)
  const [now, setNow] = useState(new Date())
  const [stats, setStats] = useState({ classes: 0, teachers: 0, subjects: 0, routines: 0 })

  useEffect(() => {
    let cancelled = false
    const ok = (r) => (r && r.status === 'fulfilled' ? (r.value.data || []) : [])
    const load = async () => {
      const [cRes, dRes, pRes, tRes, sRes, rRes, depRes] = await Promise.allSettled([
        classService.getAll(),
        dayService.getAll(),
        periodService.getAll(),
        teacherService.getAll(),
        subjectService.getAll(),
        classRoutineService.getAll(),
        departmentService.getAll(),
      ])
      if (cancelled) return
      if (cRes.status === 'rejected') console.error('Failed to load dashboard classes', cRes.reason)
      setGlanceError(cRes.status === 'rejected')
      const classes = ok(cRes)
      setGlanceClasses(classes)
      setGlanceDays(ok(dRes))
      setGlancePeriods(ok(pRes))
      setGlanceTeachers(ok(tRes))
      setGlanceDepartments(ok(depRes))
      setAllEntries(ok(rRes))
      setStats({
        classes: classes.filter(c => c.is_active !== false).length,
        teachers: ok(tRes).filter(t => t.is_active !== false).length,
        subjects: ok(sRes).filter(s => s.is_active !== false).length,
        routines: new Set(ok(rRes).map(e => e.class_id)).size,
      })
    }
    load()
    return () => { cancelled = true }
  }, [])

  // Live tick — keeps the clock and NOW/UP NEXT states fresh
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])

  const periodById = useMemo(() => Object.fromEntries(glancePeriods.map(p => [p.id, p])), [glancePeriods])
  const teacherById = useMemo(() => Object.fromEntries(glanceTeachers.map(t => [t.id, t])), [glanceTeachers])
  const departmentById = useMemo(() => Object.fromEntries(glanceDepartments.map(d => [d.id, d])), [glanceDepartments])
  const classPeriodMap = useMemo(() => {
    const m = {}
    for (const c of glanceClasses) {
      m[c.id] = glancePeriods
        .filter(p => !c.shift_id || p.shift_id === c.shift_id)
        .sort((a, b) => a.period_number - b.period_number)
    }
    return m
  }, [glanceClasses, glancePeriods])
  const todayName = WEEKDAY_NAMES[now.getDay()]
  const todayDay = glanceDays.find(d => d.name.toLowerCase() === todayName.toLowerCase())
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  // One row per class (filtered by department): current + upcoming period cells
  const classRows = useMemo(() => {
    const list = glanceClasses
      .filter(c => !deptFilter || c.department_id === deptFilter)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(c => {
        const entries = todayDay ? allEntries.filter(e => e.class_id === c.id && e.day_id === todayDay.id) : []
        return { cls: c, ...getCurrentNext(entries, classPeriodMap[c.id] || [], periodById, nowMinutes) }
      })
    return list
  }, [glanceClasses, deptFilter, allEntries, todayDay, classPeriodMap, periodById, nowMinutes])

  const parseLocalDate = (dateStr) => {
    if (!dateStr) return null
    const [y, m, d] = dateStr.split('-').map(Number)
    return new Date(y, m - 1, d)
  }

  const fetchCalendarEvents = async () => {
    try {
      const start = startOfWeek(startOfMonth(currentMonth))
      const end = endOfWeek(endOfMonth(currentMonth))
      const response = await calendarService.getEvents({
        start_date: format(start, 'yyyy-MM-dd'),
        end_date: format(end, 'yyyy-MM-dd'),
      })
      setEvents(response.data || [])
    } catch (err) {
      console.error('Failed to load events', err)
      setEvents([])
    }
  }

  const getEventsForDate = (date) => {
    const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    return events.filter(ev => {
      const s = parseLocalDate(ev.start_date)
      const e = parseLocalDate(ev.end_date)
      return s && e && normalized >= s && normalized <= e
    })
  }

  const getUpcomingEvents = () => {
    const today = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
    return events
      .filter(ev => {
        const e = parseLocalDate(ev.end_date)
        return e && e >= today
      })
      .sort((a, b) => parseLocalDate(a.start_date) - parseLocalDate(b.start_date))
      .slice(0, 8)
  }

  const getSelectedDateEvents = () => {
    if (!selectedDate) return []
    return getEventsForDate(selectedDate)
  }

  const renderCalendarGrid = () => {
    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(currentMonth)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)
    const days = eachDayOfInterval({ start: startDate, end: endDate })

    return (
      <Box>
        {/* Day Headers */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', mb: 0.5 }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
            <Box key={i} sx={{ textAlign: 'center', py: 0.75 }}>
              <Typography variant="caption" sx={{ color: '#8896a4', fontWeight: 700, fontSize: '0.68rem' }}>
                {d}
              </Typography>
            </Box>
          ))}
        </Box>
        {/* Day Cells */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px' }}>
          {days.map((day, idx) => {
            const dayEvents = getEventsForDate(day)
            const isCurrentMonth = isSameMonth(day, currentMonth)
            const isToday = isSameDay(day, new Date())
            const isSelected = selectedDate && isSameDay(day, selectedDate)
            const dayBS = adToBS(day)
            const dow = day.getDay()
            const isSat = dow === 6
            const isFri = dow === 5

            const cellContent = (
              <Box
                key={idx}
                onClick={() => setSelectedDate(day)}
                sx={{
                  aspectRatio: '1',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  position: 'relative',
                  backgroundColor: isToday
                    ? '#2d6a6f'
                    : isSelected
                    ? '#e8f5f6'
                    : isSat
                    ? '#fef2f2'
                    : isFri
                    ? '#fff8f0'
                    : 'transparent',
                  border: isSelected && !isToday ? '2px solid #2d6a6f' : '2px solid transparent',
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    backgroundColor: isToday ? '#235558' : '#f0fafa',
                  },
                  opacity: isCurrentMonth ? 1 : 0.35,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: isToday || isSelected ? 700 : 500,
                    fontSize: '0.8rem',
                    color: isToday ? '#ffffff' : isSat ? '#e53935' : isFri ? '#f59e0b' : '#1a2332',
                    lineHeight: 1.2,
                  }}
                >
                  {format(day, 'd')}
                </Typography>
                {dayBS && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.55rem',
                      color: isToday ? 'rgba(255,255,255,0.75)' : '#a0aec0',
                      lineHeight: 1,
                    }}
                  >
                    {englishToNepaliNumber(dayBS.date)}
                  </Typography>
                )}
                {dayEvents.length > 0 && (
                  <Box sx={{ display: 'flex', gap: '2px', mt: '2px' }}>
                    {dayEvents.slice(0, 3).map((ev, i) => (
                      <Box key={i} sx={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: isToday ? 'rgba(255,255,255,0.9)' : (eventTypeOptions.find(o => o.value === ev.event_type)?.color || '#2d6a6f') }} />
                    ))}
                  </Box>
                )}
              </Box>
            )

            if (dayEvents.length > 0) {
              return (
                <Tooltip
                  key={idx}
                  title={
                    <Box sx={{ p: 0.5 }}>
                      {dayEvents.slice(0, 4).map((ev, i) => (
                        <Typography key={i} variant="caption" sx={{ display: 'block', fontWeight: 600 }}>
                          {ev.title}
                        </Typography>
                      ))}
                      {dayEvents.length > 4 && <Typography variant="caption">+{dayEvents.length - 4} more</Typography>}
                    </Box>
                  }
                  placement="top"
                  arrow
                >
                  {cellContent}
                </Tooltip>
              )
            }
            return cellContent
          })}
        </Box>
      </Box>
    )
  }

  const todayBS = adToBS(new Date())
  const todayLabel = format(new Date(), 'EEEE')
  const todayMonthYear = format(new Date(), 'MMM, dd')
  const selectedEvents = getSelectedDateEvents()
  const upcomingEvents = getUpcomingEvents()

  return (
    <Box sx={{ display: 'flex', gap: 0, minHeight: 'calc(100vh - 64px)', backgroundColor: '#f4f7fb', m: -3 }}>

      {/* ════════════════ LEFT PANEL ════════════════ */}
      <Box sx={{ flex: 1, p: { xs: 2, md: 3 }, overflowY: 'auto' }}>

        {/* ── Top header ── */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, justifyContent: 'flex-start' }}>
            <Box
              component="img"
              src="/logo.png"
              alt="KEC"
              sx={{ width: 44, height: 44, objectFit: 'contain', borderRadius: '50%', border: '2px solid #e8edf2' }}
              onError={(e) => { e.target.style.display = 'none' }}
            />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a2332', lineHeight: 1.2, fontSize: '1.05rem' }}>
                KEC Routine
              </Typography>
              <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.7rem' }}>
                Kantipur Engineering College
              </Typography>
            </Box>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#1a2332', mb: 0.25 }}>
              Main Dashboard
            </Typography>
            <Typography variant="body2" sx={{ color: '#8896a4' }}>
              Class Schedule &amp; Academic Management
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'flex-end' }}>
            <Tooltip title={rightPanelOpen ? 'Hide calendar panel' : 'Show calendar panel'} placement="bottom">
              <Button
                size="small"
                onClick={() => setRightPanelOpen(o => !o)}
                startIcon={rightPanelOpen ? <ChevronRight fontSize="small" /> : <ChevronLeft fontSize="small" />}
                sx={{
                  height: 34,
                  px: 1.5,
                  gap: 0.75,
                  borderRadius: '10px',
                  fontWeight: 700,
                  textTransform: 'none',
                  fontSize: '0.72rem',
                  color: rightPanelOpen ? '#ffffff' : '#2d6a6f',
                  backgroundColor: rightPanelOpen ? '#2d6a6f' : 'transparent',
                  border: `1px solid ${rightPanelOpen ? '#2d6a6f' : '#2d6a6f80'}`,
                  '&:hover': { backgroundColor: rightPanelOpen ? '#235558' : '#e8f5f6', color: rightPanelOpen ? '#ffffff' : '#2d6a6f', borderColor: '#2d6a6f' },
                }}
              >
                Calendar
              </Button>
            </Tooltip>
            {user && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 500 }}>
                  {user.full_name || user.username}
                </Typography>
                <Avatar sx={{ width: 34, height: 34, bgcolor: '#2d6a6f', fontSize: '0.85rem' }}>
                  {(user.full_name || user.username || 'U')[0].toUpperCase()}
                </Avatar>
              </Box>
            )}
          </Box>
        </Box>

        {/* ── Today at a Glance (all classes: Now / Up Next) ── */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a2332' }}>
              Today at a Glance
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="caption" sx={{ color: '#2d6a6f', fontWeight: 700, fontVariantNumeric: 'tabular-nums', fontSize: '0.75rem' }}>
                {format(now, 'HH:mm')}
              </Typography>
              <Select
                size="small"
                value={deptFilter ?? ''}
                onChange={(e) => setDeptFilter(e.target.value === '' ? null : Number(e.target.value))}
                disabled={glanceDepartments.length === 0}
                sx={{ minWidth: 180, '& .MuiSelect-select': { fontSize: '0.78rem', py: 0.4 } }}
              >
                <MenuItem value="" sx={{ fontSize: '0.78rem' }}>
                  All Departments
                </MenuItem>
                {glanceDepartments.map(d => (
                  <MenuItem key={d.id} value={d.id} sx={{ fontSize: '0.78rem' }}>
                    {d.name}
                  </MenuItem>
                ))}
              </Select>
            </Box>
          </Box>

          {glanceClasses.length === 0 ? (
            <Box sx={{ py: 3, textAlign: 'center', border: '1px dashed #d8e0e8', borderRadius: '12px' }}>
              <Typography variant="caption" sx={{ color: '#b0bec5' }}>
                {glanceError ? 'Failed to load schedule — please check your connection' : 'Loading today’s schedule…'}
              </Typography>
            </Box>
          ) : !todayDay ? (
            <Box sx={{ py: 3, textAlign: 'center', border: '1px dashed #d8e0e8', borderRadius: '12px' }}>
              <Typography variant="caption" sx={{ color: '#b0bec5' }}>
                No working day scheduled for {todayName} — enjoy the day off 🎉
              </Typography>
            </Box>
          ) : (
            <Box>
              {/* Column headers */}
              <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 1.1fr) 1fr 1fr', gap: 1, mb: 0.75, px: 0.25 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#8896a4', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.6rem' }}>
                  Class
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#2d6a6f', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10b981' }} />
                  Now
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.6rem' }}>
                  Up Next
                </Typography>
              </Box>

              {classRows.map(({ cls, current, next, dayState, dayStart, dayEnd }) => (
                <Box key={cls.id} sx={{ display: 'grid', gridTemplateColumns: 'minmax(150px, 1.1fr) 1fr 1fr', gap: 1, mb: 0.75 }}>
                  <Box sx={{ p: 1.25, borderRadius: '12px', border: '1px solid #e8edf2', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', gap: 0.25, justifyContent: 'center' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1a2332', fontSize: '0.78rem', lineHeight: 1.2 }}>
                      {cls.name}{cls.section ? ` · ${cls.section}` : ''}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#a0aec0', fontSize: '0.6rem' }}>
                      {cls.department_id ? (departmentById[cls.department_id]?.name || '—') : 'No department'}
                    </Typography>
                  </Box>
                  <GlancePeriodCell cell={current} kind="current" teacherById={teacherById} dayState={dayState} dayStart={dayStart} dayEnd={dayEnd} />
                  <GlancePeriodCell cell={next} kind="next" teacherById={teacherById} dayState={dayState} dayStart={dayStart} dayEnd={dayEnd} />
                </Box>
              ))}

              {classRows.length === 0 && (
                <Box sx={{ py: 3, textAlign: 'center', border: '1px dashed #d8e0e8', borderRadius: '12px' }}>
                  <Typography variant="caption" sx={{ color: '#b0bec5' }}>No classes in this department</Typography>
                </Box>
              )}
            </Box>
          )}
        </Box>

        {/* ── Live stats ── */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.5, mb: 3 }}>
          <StatCard icon={<School sx={{ fontSize: 18, color: '#6366f1' }} />} label="Classes" value={stats.classes} color="#6366f1" />
          <StatCard icon={<PersonIcon sx={{ fontSize: 18, color: '#ec4899' }} />} label="Teachers" value={stats.teachers} color="#ec4899" />
          <StatCard icon={<MenuBook sx={{ fontSize: 18, color: '#f59e0b' }} />} label="Subjects" value={stats.subjects} color="#f59e0b" />
          <StatCard icon={<TableChart sx={{ fontSize: 18, color: '#10b981' }} />} label="Routines" value={stats.routines} color="#10b981" />
        </Box>

      </Box>

      {/* ════════════════ RIGHT PANEL – Calendar (on/off toggle) ════════════════ */}
      {rightPanelOpen && (
      <Box
        sx={{
          width: { xs: '100%', md: 340, lg: 380 },
          flexShrink: 0,
          borderLeft: '1px solid #e8edf2',
          backgroundColor: '#ffffff',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          overflowY: 'auto',
          position: 'sticky',
          top: 0,
          maxHeight: 'calc(100vh - 64px)',
        }}
      >
        {/* ── Date header ── */}
        <Box sx={{ px: 3, pt: 3, pb: 2, borderBottom: '1px solid #f0f4f8' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#1a2332' }}>
              {format(new Date(), 'MMM, dd')}
              <Typography component="span" variant="body2" sx={{ color: '#8896a4', fontWeight: 500, ml: 1 }}>
                {todayLabel}
              </Typography>
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <IconButton size="small" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} sx={{ width: 30, height: 30, color: '#64748b', '&:hover': { backgroundColor: '#f0f4f8' } }}>
                <ChevronLeft fontSize="small" />
              </IconButton>
              <IconButton size="small" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} sx={{ width: 30, height: 30, color: '#64748b', '&:hover': { backgroundColor: '#f0f4f8' } }}>
                <ChevronRight fontSize="small" />
              </IconButton>
              <Tooltip title="Hide calendar panel" placement="bottom">
                <IconButton size="small" onClick={() => setRightPanelOpen(false)} sx={{ width: 30, height: 30, color: '#64748b', '&:hover': { backgroundColor: '#f0f4f8' } }}>
                  <Close fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          {todayBS && (
            <Typography variant="caption" sx={{ color: '#a0aec0', fontSize: '0.7rem' }}>
              {formatBSDate(new Date(), 'long')}
            </Typography>
          )}
        </Box>

        {/* ── Month navigation label ── */}
        <Box sx={{ px: 3, pt: 2, pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#2d6a6f', letterSpacing: '0.3px' }}>
              {format(currentMonth, 'MMMM yyyy')}
            </Typography>
            <Typography variant="caption" sx={{ color: '#a0aec0', fontSize: '0.68rem' }}>
              {formatBSDate(currentMonth, 'medium')}
            </Typography>
          </Box>

          {/* ── Calendar grid ── */}
          {renderCalendarGrid()}
        </Box>

        {/* ── Selected/Upcoming Events ── */}
        <Box sx={{ flex: 1, px: 3, pb: 3, pt: 1 }}>
          <Box sx={{ borderTop: '1px solid #f0f4f8', pt: 2, mt: 1 }}>
            {/* selected-date events */}
            {selectedDate && (
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#8896a4', textTransform: 'uppercase', letterSpacing: '0.6px', fontSize: '0.68rem', display: 'block', mb: 1.5 }}>
                {isSameDay(selectedDate, new Date())
                  ? 'Today\'s Events'
                  : format(selectedDate, 'MMM d') + ' Events'}
              </Typography>
            )}
            {selectedEvents.length > 0 ? (
              selectedEvents.map((ev, i) => {
                const evColor = eventTypeOptions.find(o => o.value === ev.event_type)?.color || '#2d6a6f'
                const evStartD = parseLocalDate(ev.start_date)
                const evEndD = parseLocalDate(ev.end_date)
                const evIsMultiDay = evStartD && evEndD && evEndD > evStartD
                return (
                  <Box
                    key={ev.id || i}
                    sx={{
                      mb: 1.5,
                      p: 1.5,
                      borderRadius: '12px',
                      background: `${evColor}0d`,
                      borderLeft: `4px solid ${evColor}`,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      '&:hover': { background: `${evColor}18` },
                    }}
                    onClick={() => navigate('/dashboard/calendar')}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1a2332', fontSize: '0.82rem', mb: 0.25 }}>
                      {ev.title}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Chip
                        label={eventTypeOptions.find(o => o.value === ev.event_type)?.label || ev.event_type}
                        size="small"
                        sx={{ height: 18, fontSize: '0.62rem', backgroundColor: `${evColor}20`, color: evColor, fontWeight: 700, '& .MuiChip-label': { px: 1 } }}
                      />
                      {evIsMultiDay ? (
                        <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.68rem' }}>
                          {format(evStartD, 'MMM d')} → {format(evEndD, 'MMM d')}
                        </Typography>
                      ) : !ev.is_all_day && ev.start_time ? (
                        <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.68rem' }}>
                          {ev.start_time.substring(0, 5)}{ev.end_time && ` — ${ev.end_time.substring(0, 5)}`}
                        </Typography>
                      ) : null}
                    </Box>
                  </Box>
                )
              })
            ) : (
              selectedDate && (
                <Box sx={{ py: 2, textAlign: 'center' }}>
                  <EventNoteIcon sx={{ fontSize: 28, color: '#d1d9e0', mb: 0.5 }} />
                  <Typography variant="caption" sx={{ color: '#b0bec5', display: 'block' }}>
                    No events on {format(selectedDate, 'MMM d')}
                  </Typography>
                </Box>
              )
            )}

            {/* Upcoming section */}
            {upcomingEvents.length > 0 && (
              <>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#8896a4', textTransform: 'uppercase', letterSpacing: '0.6px', fontSize: '0.68rem', display: 'block', mt: 2, mb: 1.5 }}>
                  Upcoming Events
                </Typography>
                {upcomingEvents.filter(ev => !selectedEvents.find(se => se.id === ev.id)).slice(0, 5).map((ev, i) => {
                  const upColor = eventTypeOptions.find(o => o.value === ev.event_type)?.color || '#2d6a6f'
                  const upStartD = parseLocalDate(ev.start_date)
                  const upEndD = parseLocalDate(ev.end_date)
                  const upIsMultiDay = upStartD && upEndD && upEndD > upStartD
                  return (
                    <Box
                      key={ev.id || i}
                      sx={{
                        mb: 1.5,
                        p: 1.5,
                        borderRadius: '12px',
                        background: '#f8fafc',
                        borderLeft: `4px solid ${upColor}`,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        '&:hover': { background: '#f0f4f8' },
                      }}
                      onClick={() => navigate('/dashboard/calendar')}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#1a2332', fontSize: '0.82rem', mb: 0.25 }}>
                        {ev.title}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.68rem' }}>
                          {upStartD && format(upStartD, 'MMM d, yyyy')}{upIsMultiDay && upEndD ? ` → ${format(upEndD, 'MMM d')}` : ''}
                        </Typography>
                        <Chip
                          label={eventTypeOptions.find(o => o.value === ev.event_type)?.label || ev.event_type}
                          size="small"
                          sx={{ height: 16, fontSize: '0.6rem', backgroundColor: `${upColor}18`, color: upColor, fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
                        />
                      </Box>
                    </Box>
                  )
                })}
              </>
            )}

            {upcomingEvents.length === 0 && !selectedEvents.length && (
              <Box sx={{ py: 3, textAlign: 'center' }}>
                <CalendarIcon sx={{ fontSize: 32, color: '#d1d9e0', mb: 1 }} />
                <Typography variant="caption" sx={{ color: '#b0bec5', display: 'block' }}>
                  No upcoming events this month
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
      )}
    </Box>
  )
}
