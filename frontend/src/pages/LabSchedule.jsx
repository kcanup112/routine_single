import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Alert,
  Tooltip,
} from '@mui/material'
import { Refresh as RefreshIcon } from '@mui/icons-material'
import { roomService, dayService, periodService, classRoutineService } from '../services'

// ── Section rules ────────────────────────────────────────────────────────────
// A lab room is bucketed by matching its name against these patterns.
const SECTIONS = [
  { id: 'electronics', tab: 'Electronics Lab', match: /electron|electrical/i },
  { id: 'computer', tab: 'Computer Lab', match: /computer/i },
  { id: 'civil', tab: 'Civil Lab', match: /hydraulics|rcc|soil|transportation|structure|tos|som/i },
  { id: 'basic', tab: 'Basic Science Lab', match: /drawing|chem|physic/i },
]

// Subject-level lab mapping: some subjects have a dedicated lab of their own.
// Even when the routine currently books the session into a shared room, these
// are shown in their own section under their own lab name (the room actually
// used is kept on the row as a hover tooltip).
const SUBJECT_LABS = [
  { match: /water supply/i, section: 'civil', lab: 'Water Supply Lab' },
]

const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase()

const ordinal = (i) => (i < 3 ? ['1st', '2nd', '3rd'][i] : `${i + 1}th`)

const fmtTime = (t) => (t || '').substring(0, 5)

const LabSchedule = () => {
  const [tab, setTab] = useState(0)
  const [rooms, setRooms] = useState([])
  const [days, setDays] = useState([])
  const [periods, setPeriods] = useState([])
  const [routines, setRoutines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastRefreshed, setLastRefreshed] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [roomRes, dayRes, periodRes, routineRes] = await Promise.all([
        roomService.getAll(),
        dayService.getAll(),
        periodService.getAll(),
        classRoutineService.getAll(),
      ])
      setRooms(Array.isArray(roomRes.data) ? roomRes.data : [])
      setDays(Array.isArray(dayRes.data) ? dayRes.data : [])
      setPeriods(Array.isArray(periodRes.data) ? periodRes.data : [])
      setRoutines(Array.isArray(routineRes.data) ? routineRes.data : [])
      setLastRefreshed(new Date())
    } catch (e) {
      console.error('Lab schedule load error:', e)
      setError('Failed to load lab schedule data. Try refreshing again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // ── Derived lookups ────────────────────────────────────────────────────────
  const teachingPeriods = useMemo(
    () => periods
      .filter(p => p.is_teaching_period !== false)
      .sort((a, b) => (a.period_number || 0) - (b.period_number || 0)),
    [periods]
  )

  const periodIndex = useMemo(() => {
    const m = {}
    teachingPeriods.forEach((p, i) => { m[p.id] = i })
    return m
  }, [teachingPeriods])

  const sortedDays = useMemo(
    () => [...days].sort((a, b) => (a.day_number || 0) - (b.day_number || 0)),
    [days]
  )

  // Map of normalized lab room name/number → room (only rooms typed as lab)
  const labRoomMap = useMemo(() => {
    const m = new Map()
    rooms.filter(r => r.type === 'lab').forEach(r => {
      const num = norm(r.room_number)
      const name = norm(r.name)
      if (num && !m.has(num)) m.set(num, r)
      if (name && !m.has(name)) m.set(name, r)
    })
    return m
  }, [rooms])

  const sectionOfRoom = (room) => {
    const label = `${room.name || ''} ${room.room_number || ''}`
    const rule = SECTIONS.find(s => s.match.test(label))
    return rule ? rule.id : null
  }

  const todayName = useMemo(() => {
    const d = days.find(x => x.day_number === new Date().getDay())
    return d ? d.name : null
  }, [days])

  // ── Bucket routine entries into sections / days / rooms ───────────────────
  // Each group = one (day, room) with its lab entries (one row per entry).
  const sectionData = useMemo(() => {
    const out = { electronics: [], computer: [], civil: [], basic: [] }
    const dayOrder = {}
    sortedDays.forEach((d, i) => { dayOrder[d.id] = i })

    routines
      .filter(e => e.is_lab && e.lab_room)
      .forEach(e => {
        let room = null
        let sid = null
        // 1) Subject with a dedicated lab → show it under that lab, in its section
        if (e.subject) {
          const sl = SUBJECT_LABS.find(s => s.match.test(e.subject.name || ''))
          if (sl) {
            sid = sl.section
            room = {
              id: 'virtual-' + sl.lab.toLowerCase().replace(/\s+/g, '-'),
              name: sl.lab,
              room_number: sl.lab,
              actual: labRoomMap.get(norm(e.lab_room)) || null,
            }
          }
        }
        // 2) Otherwise classify strictly by the assigned lab room
        if (!sid) {
          const real = labRoomMap.get(norm(e.lab_room))
          if (!real) return // assigned to a non-lab room (e.g. a classroom) — skip
          room = real
          sid = sectionOfRoom(real)
        }
        if (!sid) return
        if (!out[sid].some(g => g.dayId === e.day_id && (g.room.id || g.room.room_number) === (room.id || room.room_number))) {
          out[sid].push({ dayId: e.day_id, room, entries: [] })
        }
        const g = out[sid].find(g2 => g2.dayId === e.day_id && (g2.room.id || g2.room.room_number) === (room.id || room.room_number))
        g.entries.push(e)
      })

    Object.keys(out).forEach(sid => {
      out[sid].forEach(g => {
        g.entries.sort((a, b) => (periodIndex[a.period_id] ?? 0) - (periodIndex[b.period_id] ?? 0))
      })
      out[sid].sort((a, b) => {
        const d = (dayOrder[a.dayId] ?? 99) - (dayOrder[b.dayId] ?? 99)
        if (d) return d
        return norm(a.room.name || a.room.room_number).localeCompare(norm(b.room.name || b.room.room_number))
      })
    })
    return out
  }, [routines, labRoomMap, sortedDays, periodIndex])

  const section = SECTIONS[tab]
  const groups = sectionData[section.id] || []

  const sectionStats = useMemo(() => {
    const roomsSet = new Set()
    let sessions = 0
    groups.forEach(g => {
      roomsSet.add(g.room.id || g.room.room_number)
      sessions += g.entries.length
    })
    return { rooms: roomsSet.size, sessions }
  }, [groups])

  // ── Flatten groups into table rows (day cell + room cell with rowSpans) ───
  const tableRows = useMemo(() => {
    const out = []
    const dayRowCounts = {}
    groups.forEach(g => { dayRowCounts[g.dayId] = (dayRowCounts[g.dayId] || 0) + g.entries.length })
    const seenDay = {}
    const seenRoom = {}
    groups.forEach(g => {
      const day = sortedDays.find(d => d.id === g.dayId)
      const roomKey = g.room.id || g.room.room_number
      g.entries.forEach(entry => {
        const isDayStart = !seenDay[g.dayId]
        const isRoomStart = !seenRoom[g.dayId + '|' + roomKey]
        out.push({
          day,
          isDayStart,
          daySpan: isDayStart ? dayRowCounts[g.dayId] : 0,
          room: g.room,
          isRoomStart,
          roomSpan: isRoomStart ? g.entries.length : 0,
          entry,
          isToday: Boolean(day && day.name === todayName),
        })
        seenDay[g.dayId] = true
        seenRoom[g.dayId + '|' + roomKey] = true
      })
    })
    return out
  }, [groups, sortedDays, todayName])

  const renderEntryCells = (row) => {
    const cells = []
    let skip = 0
    teachingPeriods.forEach((p, pi) => {
      if (skip > 0) { skip -= 1; return }
      const isActive = row.entry.period_id === p.id
      if (isActive) {
        const span = Math.min(row.entry.num_periods || 1, teachingPeriods.length - pi)
        cells.push({ pi, active: true, span })
        if (span > 1) skip = span - 1
      } else {
        cells.push({ pi, active: false, span: 1 })
      }
    })
    return cells
  }

  return (
    <Box>
      {/* ── Page header ── */}
      <Box sx={{ mb: 2.5, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#1a2332', mb: 0.5 }}>
            Lab Schedule
          </Typography>
          <Typography variant="body1" sx={{ color: '#8896a4' }}>
            Derived live from class routines — only sessions assigned to lab rooms are shown
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {lastRefreshed && (
            <Typography variant="caption" sx={{ color: '#8896a4', whiteSpace: 'nowrap' }}>
              Refreshed {lastRefreshed.toLocaleTimeString()}
            </Typography>
          )}
          <Button
            variant="outlined"
            size="small"
            startIcon={loading ? <CircularProgress size={14} /> : <RefreshIcon fontSize="small" />}
            onClick={loadData}
            disabled={loading}
            sx={{ borderColor: '#2d6a6f', color: '#2d6a6f', fontWeight: 700, textTransform: 'none' }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ borderRadius: 3, border: '1px solid #c9d4de', overflow: 'hidden' }} elevation={0}>
        <Tabs
          value={tab}
          onChange={(e, v) => setTab(v)}
          sx={{
            borderBottom: '1px solid #c9d4de',
            px: 2,
            '& .MuiTab-root': { minHeight: 48, textTransform: 'none', fontWeight: 700, fontSize: '0.85rem', color: '#8896a4' },
            '& .Mui-selected': { color: '#2d6a6f' },
            '& .MuiTabs-indicator': { height: 3 },
          }}
        >
          {SECTIONS.map(s => (
            <Tab key={s.id} label={s.tab} />
          ))}
        </Tabs>

        <Box sx={{ px: 2.5, pt: 2, pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1a2332' }}>
              {section.tab}
            </Typography>
            <Typography variant="caption" sx={{ color: '#8896a4' }}>
              {sectionStats.rooms} lab room{sectionStats.rooms === 1 ? '' : 's'} · {sectionStats.sessions} session{sectionStats.sessions === 1 ? '' : 's'} this week
            </Typography>
          </Box>

          {loading ? (
            <Box sx={{ py: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
              <CircularProgress size={28} sx={{ color: '#2d6a6f' }} />
              <Typography variant="body2" sx={{ color: '#8896a4' }}>Loading lab schedule…</Typography>
            </Box>
          ) : tableRows.length === 0 ? (
            <Box sx={{ py: 10, textAlign: 'center', border: '2px dashed #d8e0e8', borderRadius: 3, background: 'rgba(255, 255, 255, 0.6)' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#475569', mb: 1 }}>
                No lab sessions scheduled
              </Typography>
              <Typography variant="body2" sx={{ color: '#8896a4' }}>
                No class routine entries are assigned to {section.tab} rooms yet. Assign lab rooms in Class Routine and hit Refresh.
              </Typography>
            </Box>
          ) : (
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ '& .MuiTableCell-root': { backgroundColor: '#f4f7fb' } }}>
                    <TableCell sx={{ fontWeight: 800, color: '#1a2332', fontSize: '0.72rem', width: 84, borderRight: '1px solid #c9d4de', borderBottom: '2px solid #c9d4de' }}>
                      Day
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#1a2332', fontSize: '0.72rem', width: 110, borderRight: '1px solid #c9d4de', borderBottom: '2px solid #c9d4de' }}>
                      Lab Room
                    </TableCell>
                    {teachingPeriods.map((p, i) => (
                      <TableCell key={p.id} sx={{ px: 0.75, minWidth: 104, borderRight: i === teachingPeriods.length - 1 ? 'none' : '1px solid #d9e1e8', borderBottom: '2px solid #c9d4de' }}>
                        <Box sx={{ fontWeight: 800, color: '#1a2332', fontSize: '0.72rem' }}>{ordinal(i)}</Box>
                        <Box sx={{ fontSize: '0.62rem', color: '#8896a4', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                          {fmtTime(p.start_time)}-{fmtTime(p.end_time)}
                        </Box>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tableRows.map((row, ri) => (
                    <TableRow
                      key={ri}
                      sx={{
                        backgroundColor: row.isToday ? 'rgba(45, 106, 111, 0.05)' : undefined,
                        '&:hover': { backgroundColor: row.isToday ? 'rgba(45, 106, 111, 0.09)' : undefined },
                      }}
                    >
                      {row.isDayStart && (
                        <TableCell
                          rowSpan={row.daySpan}
                          sx={{
                            borderRight: '1px solid #c9d4de',
                            borderLeft: row.isToday ? '3px solid #2d6a6f' : '3px solid transparent',
                            verticalAlign: 'middle',
                          }}
                        >
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, alignItems: 'flex-start' }}>
                            <Typography sx={{ fontWeight: 800, color: row.isToday ? '#2d6a6f' : '#1a2332', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                              {row.day ? row.day.name : ''}
                            </Typography>
                            {row.isToday && (
                              <Typography sx={{ height: 16, fontSize: '0.55rem', fontWeight: 800, backgroundColor: '#2d6a6f', color: '#fff', px: 0.75, borderRadius: 8, lineHeight: '16px' }}>
                                Today
                              </Typography>
                            )}
                          </Box>
                        </TableCell>
                      )}
                      {row.isRoomStart && (
                        <TableCell
                          rowSpan={row.roomSpan}
                          sx={{ fontWeight: 700, color: '#475569', fontSize: '0.72rem', borderRight: '1px solid #c9d4de', verticalAlign: 'middle', whiteSpace: 'nowrap' }}
                        >
                          {row.room.actual ? (
                            <Tooltip title={`Held in: ${row.room.actual.name || row.room.actual.room_number}`} arrow>
                              <span>{row.room.name || row.room.room_number}</span>
                            </Tooltip>
                          ) : (
                            row.room.name || row.room.room_number
                          )}
                        </TableCell>
                      )}
                      {renderEntryCells(row).map(({ pi, active, span }) => {
                        const isLast = pi + span >= teachingPeriods.length
                        const entry = active ? row.entry : null
                        return (
                          <TableCell key={pi} colSpan={span} sx={{ px: 0.75, py: 0.75, borderBottom: '1px solid #d9e1e8', borderRight: isLast ? 'none' : '1px solid #d9e1e8' }}>
                            {entry ? (
                              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 0.2 }}>
                                <Typography sx={{ fontSize: '0.68rem', lineHeight: 1.3, color: '#1a2332', fontWeight: 700 }}>
                                  {entry.class ? entry.class.name : '—'}
                                </Typography>
                                {entry.subject && (
                                  <Typography sx={{ fontSize: '0.62rem', lineHeight: 1.3, color: '#475569' }}>
                                    {entry.subject.name}
                                  </Typography>
                                )}
                                {entry.group && entry.group !== 'BREAK' && entry.group !== 'LC' && (
                                  <Typography sx={{ fontSize: '0.55rem', color: '#2d6a6f', fontWeight: 600 }}>
                                    Group {entry.group}
                                  </Typography>
                                )}
                                {(entry.num_periods || 1) > 1 && (
                                  <Typography sx={{ color: '#9aa7b4', fontSize: '0.55rem', fontWeight: 600 }}>
                                    ×{entry.num_periods} periods
                                  </Typography>
                                )}
                              </Box>
                            ) : (
                              <Typography sx={{ color: '#d3dbe2', fontSize: '0.65rem', textAlign: 'center' }}>—</Typography>
                            )}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Paper>
    </Box>
  )
}

export default LabSchedule
