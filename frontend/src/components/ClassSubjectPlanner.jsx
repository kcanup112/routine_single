import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  TextField,
  Tooltip,
  LinearProgress,
  Typography,
  Box,
  Button,
  Menu,
  MenuItem,
  Popover,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import AddIcon from '@mui/icons-material/Add'
import GroupsIcon from '@mui/icons-material/Groups'
import ScienceIcon from '@mui/icons-material/Science'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CopyAllIcon from '@mui/icons-material/CopyAll'
import SearchIcon from '@mui/icons-material/Search'
import { classSubjectService, teacherService } from '../services'

const ROLE_LABEL = {
  theory: 'theory teacher',
  lead: 'lab lead',
  assist: 'lab assist',
}

const CELL_STYLES = {
  theory: { color: '#1a2332', fontWeight: 600 },
  lead: { color: '#2d6a6f', fontWeight: 700 },
  assist: { color: '#b45309', fontWeight: 600 },
}

const groupByRole = (s) => ({
  theory: s.assignments.filter((a) => a.role === 'theory'),
  lead: s.assignments.filter((a) => a.role === 'lead'),
  assist: s.assignments.filter((a) => a.role === 'assist'),
})

export default function ClassSubjectPlanner({ open, classRow, allClasses, onClose }) {
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copying, setCopying] = useState(false)
  const [picker, setPicker] = useState(null) // { anchorEl, subject, role }
  const [pickerQuery, setPickerQuery] = useState('')
  const [copyAnchor, setCopyAnchor] = useState(null)

  const classId = classRow?.id
  const siblings = useMemo(
    () => (allClasses || []).filter((c) => c.semester_id === classRow?.semester_id && c.id !== classRow?.id && c.is_active !== false),
    [allClasses, classRow]
  )

  const loadData = useCallback(async () => {
    if (!classId) return
    setLoading(true)
    try {
      const [subjectsRes, teachersRes] = await Promise.all([
        classSubjectService.getClassSubjects(classId),
        teacherService.getAll({ limit: 10000 }).catch(() => ({ data: [] })),
      ])
      setSubjects(Array.isArray(subjectsRes.data) ? subjectsRes.data : [])
      setTeachers(Array.isArray(teachersRes.data) ? teachersRes.data.filter((t) => t.is_active !== false) : [])
    } catch (error) {
      console.error('Error loading class subject roster:', error)
    }
    setLoading(false)
  }, [classId])

  useEffect(() => {
    if (open) {
      setPicker(null)
      setPickerQuery('')
      loadData()
    }
  }, [open, loadData])

  // Column counts grow if any subject carries more than the minimum 3
  const theoryCols = Math.max(3, ...subjects.map((s) => groupByRole(s).theory.length))
  const assistCols = Math.max(3, ...subjects.map((s) => groupByRole(s).assist.length))

  const openPicker = (event, subject, role) => {
    event.stopPropagation()
    setPicker({ anchorEl: event.currentTarget, subject, role })
    setPickerQuery('')
  }

  const closePicker = () => setPicker(null)

  const handleAssign = async (teacher) => {
    if (!picker) return
    const { subject, role } = picker
    setSaving(true)
    try {
      const res = await classSubjectService.assignTeacher(classId, subject.subject_id, {
        teacher_id: teacher.id,
        role,
      })
      setSubjects((prev) =>
        prev.map((s) =>
          s.subject_id === subject.subject_id
            ? {
                ...s,
                assignments: [
                  ...s.assignments.filter((a) => a.teacher_id !== teacher.id),
                  { assignment_id: res.data.id, teacher_id: teacher.id, teacher_name: teacher.name, role: res.data.role },
                ],
              }
            : s
        )
      )
      closePicker()
    } catch (error) {
      console.error('Error assigning teacher:', error)
      alert(error.response?.data?.detail || 'Failed to assign teacher')
    }
    setSaving(false)
  }

  const handleUnassign = async (subject, assignment) => {
    setSaving(true)
    try {
      await classSubjectService.unassignTeacher(classId, subject.subject_id, assignment.teacher_id)
      setSubjects((prev) =>
        prev.map((s) =>
          s.subject_id === subject.subject_id
            ? { ...s, assignments: s.assignments.filter((a) => a.assignment_id !== assignment.assignment_id) }
            : s
        )
      )
    } catch (error) {
      console.error('Error removing teacher:', error)
      alert(error.response?.data?.detail || 'Failed to remove teacher')
    }
    setSaving(false)
  }

  const handleCopyRoster = async (sourceClass) => {
    setCopyAnchor(null)
    setCopying(true)
    let added = 0
    let skipped = 0
    try {
      const res = await classSubjectService.getClassSubjects(sourceClass.id)
      const current = await classSubjectService.getClassSubjects(classId)
      const currentMap = {}
      current.data.forEach((s) => {
        currentMap[s.subject_id] = new Set(s.assignments.map((a) => a.teacher_id))
      })
      const jobs = []
      res.data.forEach((s) => {
        const existing = currentMap[s.subject_id]
        if (!existing) return
        s.assignments.forEach((a) => {
          if (existing.has(a.teacher_id)) {
            skipped += 1
          } else {
            jobs.push(
              classSubjectService
                .assignTeacher(classId, s.subject_id, { teacher_id: a.teacher_id, role: a.role })
                .then(() => {
                  added += 1
                })
                .catch(() => {
                  skipped += 1
                })
            )
          }
        })
      })
      await Promise.all(jobs)
      await loadData()
      alert(`Copied from ${sourceClass.name}: ${added} teacher${added === 1 ? '' : 's'} added, ${skipped} already present.`)
    } catch (error) {
      console.error('Error copying roster:', error)
      alert(error.response?.data?.detail || 'Failed to copy roster')
    }
    setCopying(false)
  }

  // Teachers available for the open cell: excludes everyone already on this subject (any role)
  const pickerTeachers = () => {
    if (!picker) return { suggested: [], rest: [] }
    const assigned = new Set(picker.subject.assignments.map((a) => a.teacher_id))
    const q = pickerQuery.trim().toLowerCase()
    const matches = (t) => !q || t.name.toLowerCase().includes(q) || (t.abbreviation || '').toLowerCase().includes(q)
    const suggested = picker.subject.suggested_teachers
      .filter((st) => !assigned.has(st.teacher_id))
      .map((st) => teachers.find((t) => t.id === st.teacher_id))
      .filter(Boolean)
      .filter(matches)
    const rest = teachers
      .filter((t) => !assigned.has(t.id) && !suggested.some((s) => s.id === t.id))
      .filter(matches)
    return { suggested, rest }
  }

  const { suggested, rest } = picker ? pickerTeachers() : { suggested: [], rest: [] }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xl">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 4, bgcolor: '#f8fafc' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 38, height: 38, borderRadius: '10px', backgroundColor: '#2d6a6f18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <GroupsIcon sx={{ color: '#2d6a6f' }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a2332', lineHeight: 1.2 }}>
              Teacher Planner — {classRow?.name}
            </Typography>
            <Typography variant="body2" sx={{ color: '#8896a4' }}>
              {classRow?.semester_name || 'Semester'} · {subjects.length} subject{subjects.length === 1 ? '' : 's'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {siblings.length > 0 && (
            <>
              <Button
                size="small"
                startIcon={copying ? <LinearProgress sx={{ height: 14, width: 14 }} /> : <CopyAllIcon />}
                onClick={(e) => setCopyAnchor(e.currentTarget)}
                disabled={copying || loading}
                sx={{ textTransform: 'none', fontWeight: 600, color: '#2d6a6f' }}
              >
                Copy roster from…
              </Button>
              <Menu anchorEl={copyAnchor} open={Boolean(copyAnchor)} onClose={() => setCopyAnchor(null)}>
                {siblings.map((c) => (
                  <MenuItem key={c.id} onClick={() => handleCopyRoster(c)} sx={{ fontSize: '0.85rem' }}>
                    {c.name}
                  </MenuItem>
                ))}
              </Menu>
            </>
          )}
          <IconButton size="small" onClick={onClose} sx={{ color: '#8896a4', '&:hover': { backgroundColor: '#1a23320d' } }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      {loading && (
        <Box sx={{ p: 6, display: 'flex', justifyContent: 'center' }}>
          <LinearProgress sx={{ width: '100%' }} />
        </Box>
      )}

      {!loading && (
        <DialogContent dividers sx={{ p: 0, maxHeight: '75vh', overflow: 'auto' }}>
          {subjects.length === 0 ? (
            <Typography sx={{ p: 6, textAlign: 'center', color: '#8896a4' }}>
              This semester has no subjects yet. Add them on the Semesters page first.
            </Typography>
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <table sx={{ borderCollapse: 'collapse', width: '100%', minWidth: 760 }}>
                <thead>
                  <tr>
                    <th rowSpan={2} sx={{ border: '1px solid #e8edf2', backgroundColor: '#f8fafc', py: 1.5, px: 2, textAlign: 'left', minWidth: 200 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#1a2332' }}>Subject</Typography>
                    </th>
                    <th colSpan={theoryCols} sx={{ border: '1px solid #e8edf2', backgroundColor: '#f8fafc', py: 1, textAlign: 'center' }}>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#1a2332' }}>Theory teacher</Typography>
                    </th>
                    <th colSpan={1 + assistCols} sx={{ border: '1px solid #e8edf2', backgroundColor: '#f8fafc', py: 1, textAlign: 'center' }}>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#1a2332' }}>Lab teachers</Typography>
                    </th>
                  </tr>
                  <tr>
                    {Array.from({ length: theoryCols }).map((_, i) => (
                      <th key={`t-h-${i}`} sx={{ border: '1px solid #e8edf2', backgroundColor: '#fcfdfe', py: 0.5, px: 1 }}>
                        <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {i + 1}
                        </Typography>
                      </th>
                    ))}
                    <th sx={{ border: '1px solid #e8edf2', backgroundColor: '#fcfdfe', py: 0.5, px: 1, textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ color: '#2d6a6f', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Lead
                      </Typography>
                    </th>
                    {Array.from({ length: assistCols }).map((_, i) => (
                      <th key={`a-h-${i}`} sx={{ border: '1px solid #e8edf2', backgroundColor: '#fcfdfe', py: 0.5, px: 1, textAlign: 'center' }}>
                        <Typography variant="caption" sx={{ color: '#b45309', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Assist
                        </Typography>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subject) => {
                    const g = groupByRole(subject)
                    const hasLead = g.lead.length > 0
                    const hasAssist = g.assist.length > 0
                    const labIncomplete = subject.is_lab && (!hasLead || !hasAssist)
                    const extraLeads = g.lead.slice(1)
                    return (
                      <tr key={subject.subject_id} sx={{ '&:hover td': { backgroundColor: '#fcfdfe' } }}>
                        <td sx={{ border: '1px solid #f0f4f8', py: 0.9, px: 1.5, verticalAlign: 'middle' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#1a2332' }}>{subject.name}</Typography>
                            {subject.code && <Typography variant="caption" sx={{ color: '#8896a4' }}>({subject.code})</Typography>}
                            {subject.is_lab ? (
                              <Chip size="small" icon={<ScienceIcon />} label="Lab" sx={{ height: 18, fontSize: '0.62rem', backgroundColor: '#7c3aed14', color: '#7c3aed' }} />
                            ) : (
                              <Chip size="small" label="Theory" sx={{ height: 18, fontSize: '0.62rem', backgroundColor: '#2d6a6f10', color: '#2d6a6f' }} />
                            )}
                            {labIncomplete && (
                              <Tooltip title={hasLead ? 'Lab has no assist teacher' : 'Lab has no lead teacher'}>
                                <WarningAmberIcon sx={{ fontSize: 16, color: '#d97706' }} />
                              </Tooltip>
                            )}
                          </Box>
                        </td>
                        {Array.from({ length: theoryCols }).map((_, i) => (
                          <TeacherCell key={`t-${i}`} subject={subject} role="theory" assignment={g.theory[i]} saving={saving} onOpenPicker={openPicker} onRemove={handleUnassign} />
                        ))}
                        <td sx={{ border: '1px solid #f0f4f8', py: 0.75, px: 0.5, textAlign: 'center' }}>
                          {g.lead[0] ? (
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 0.5,
                                borderRadius: '8px',
                                px: 0.75,
                                py: 0.35,
                                backgroundColor: '#2d6a6f0f',
                              }}
                            >
                              <Typography sx={{ ...CELL_STYLES.lead, fontSize: '0.82rem', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={g.lead[0].teacher_name}>
                                {g.lead[0].teacher_name}
                              </Typography>
                              {extraLeads.length > 0 && (
                                <Tooltip title={`Also lead: ${extraLeads.map((l) => l.teacher_name).join(', ')}`}>
                                  <Chip size="small" label={`+${extraLeads.length}`} sx={{ height: 16, fontSize: '0.6rem', minWidth: 20, py: 0, backgroundColor: '#2d6a6f', color: '#fff' }} />
                                </Tooltip>
                              )}
                              <IconButton size="small" disabled={saving} onClick={() => handleUnassign(subject, g.lead[0])} sx={{ p: 0.2, color: '#94a3b8', '&:hover': { color: '#ef4444', backgroundColor: '#ef444414' } }}>
                                <CloseIcon sx={{ fontSize: 13 }} />
                              </IconButton>
                            </Box>
                          ) : subject.is_lab ? (
                            <IconButton
                              size="small"
                              disabled={saving}
                              onClick={(e) => openPicker(e, subject, 'lead')}
                              sx={{ p: 0.35, color: '#d97706', '&:hover': { color: '#2d6a6f', backgroundColor: '#2d6a6f0d' } }}
                            >
                              <AddIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          ) : (
                            <Typography variant="caption" sx={{ color: '#cbd5e1', fontSize: '0.65rem' }}>
                              —
                            </Typography>
                          )}
                        </td>
                        {Array.from({ length: assistCols }).map((_, i) => (
                          <TeacherCell key={`a-${i}`} subject={subject} role="assist" assignment={g.assist[i]} disabled={!subject.is_lab} saving={saving} onOpenPicker={openPicker} onRemove={handleUnassign} />
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Box>
          )}
        </DialogContent>
      )}

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', fontWeight: 600 }}>
          Done
        </Button>
      </DialogActions>

      <Popover
        open={Boolean(picker)}
        anchorEl={picker?.anchorEl}
        onClose={closePicker}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { width: 300, maxWidth: '90vw' } }}
      >
        {picker && (
          <Box sx={{ p: 1.5, maxHeight: 400, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1a2332', flex: 1 }}>
                Add {ROLE_LABEL[picker.role]}
              </Typography>
              <Typography variant="caption" sx={{ color: '#8896a4' }}>
                {picker.subject.name}
              </Typography>
              <IconButton size="small" onClick={closePicker} sx={{ p: 0.25, color: '#8896a4' }}>
                <CloseIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Box>
            <TextField
              autoFocus
              size="small"
              fullWidth
              placeholder="Search teacher…"
              value={pickerQuery}
              onChange={(e) => setPickerQuery(e.target.value)}
              sx={{ mb: 1 }}
              InputProps={{ startAdornment: <SearchIcon sx={{ fontSize: 16, color: '#8896a4', mr: 0.5 }} /> }}
            />
            <Box sx={{ overflowY: 'auto', flex: 1, pr: 0.5 }}>
              {suggested.length === 0 && rest.length === 0 ? (
                <Typography variant="body2" sx={{ color: '#8896a4', py: 1, textAlign: 'center' }}>
                  No matching teachers.
                </Typography>
              ) : (
                <>
                  {suggested.length > 0 && (
                    <Typography variant="caption" sx={{ display: 'block', color: '#2d6a6f', fontWeight: 700, mt: 0.25, mb: 0.25, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: '0.05em' }}>
                      Teaches this subject
                    </Typography>
                  )}
                  {suggested.map((t) => (
                    <TeacherPickRow key={t.id} teacher={t} onPick={() => handleAssign(t)} disabled={saving} showBadge />
                  ))}
                  {rest.length > 0 && suggested.length > 0 && (
                    <Typography variant="caption" sx={{ display: 'block', color: '#8896a4', fontWeight: 700, mt: 1, mb: 0.25, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: '0.05em' }}>
                      All other teachers
                    </Typography>
                  )}
                  {rest.map((t) => (
                    <TeacherPickRow key={t.id} teacher={t} onPick={() => handleAssign(t)} disabled={saving} />
                  ))}
                </>
              )}
            </Box>
          </Box>
        )}
      </Popover>
    </Dialog>
  )
}

// Top-level (stable identity) so cells don't remount on every render —
// the open picker's anchor element must survive re-renders.
function TeacherCell({ subject, role, assignment, disabled, saving, onOpenPicker, onRemove }) {
  if (disabled) {
    return (
      <td sx={{ border: '1px solid #f0f4f8', textAlign: 'center', backgroundColor: '#f8fafc', py: 1.25 }}>
        <Typography variant="caption" sx={{ color: '#cbd5e1', fontSize: '0.65rem' }}>
          —
        </Typography>
      </td>
    )
  }
  if (assignment) {
    return (
      <td sx={{ border: '1px solid #f0f4f8', py: 0.75, px: 0.5, textAlign: 'center' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.5,
            borderRadius: '8px',
            px: 0.75,
            py: 0.35,
            backgroundColor: role === 'lead' ? '#2d6a6f0f' : role === 'assist' ? '#b453090d' : '#f8fafc',
          }}
        >
          <Typography sx={{ ...CELL_STYLES[role], fontSize: '0.82rem', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={assignment.teacher_name}>
            {assignment.teacher_name}
          </Typography>
          <IconButton size="small" disabled={saving} onClick={() => onRemove(subject, assignment)} sx={{ p: 0.2, color: '#94a3b8', '&:hover': { color: '#ef4444', backgroundColor: '#ef444414' } }}>
            <CloseIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Box>
      </td>
    )
  }
  return (
    <td sx={{ border: '1px solid #f0f4f8', py: 0.5, px: 0.25, textAlign: 'center' }}>
      <IconButton
        size="small"
        disabled={saving}
        onClick={(e) => onOpenPicker(e, subject, role)}
        sx={{ p: 0.35, color: '#94a3b8', '&:hover': { color: '#2d6a6f', backgroundColor: '#2d6a6f0d' } }}
      >
        <AddIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </td>
  )
}

function TeacherPickRow({ teacher, onPick, disabled, showBadge }) {
  return (
    <Box
      onClick={() => !disabled && onPick()}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1,
        py: 0.6,
        borderRadius: '8px',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        '&:hover': { backgroundColor: disabled ? 'transparent' : '#2d6a6f0d' },
      }}
    >
      <Box sx={{ width: 26, height: 26, borderRadius: '50%', backgroundColor: '#2d6a6f14', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Typography variant="caption" sx={{ color: '#2d6a6f', fontWeight: 700, fontSize: '0.65rem' }}>
          {(teacher.abbreviation || teacher.name || '?').slice(0, 2).toUpperCase()}
        </Typography>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1a2332', fontSize: '0.82rem', lineHeight: 1.2 }}>
          {teacher.name}
        </Typography>
        {teacher.designation && (
          <Typography variant="caption" sx={{ color: '#8896a4', fontSize: '0.68rem' }}>
            {teacher.designation}
          </Typography>
        )}
      </Box>
      {showBadge && (
        <Tooltip title="Already mapped to this subject globally">
          <CheckCircleIcon sx={{ fontSize: 16, color: '#16a34a', marginLeft: 'auto' }} />
        </Tooltip>
      )}
    </Box>
  )
}
