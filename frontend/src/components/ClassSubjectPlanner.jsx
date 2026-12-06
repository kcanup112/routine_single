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
  Paper,
} from '@mui/material'
import { CloseIcon, AddIcon, GroupsIcon, ScienceIcon, WarningAmberIcon, CheckCircleIcon, CopyAllIcon, SearchIcon } from './icons'
import { classSubjectService, teacherService } from '../services'

const ROLE_LABEL = {
  theory: 'theory teacher',
  lead: 'lab lead',
  assist: 'lab assist',
}

// Role tone map: theory reads as neutral ink, lead as teal, assist as amber.
// Carries the semantic distinction the old numbered columns used to.
const ROLE_TONES = {
  theory: { backgroundColor: '#f1f5f9', color: '#1a2332', fontWeight: 600 },
  lead: { backgroundColor: '#2d6a6f14', color: '#2d6a6f', fontWeight: 700 },
  assist: { backgroundColor: '#b4530914', color: '#b45309', fontWeight: 600 },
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
            <Typography variant="body2" sx={{ color: '#64748b' }}>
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
          <IconButton size="small" onClick={onClose} sx={{ color: '#64748b', '&:hover': { backgroundColor: '#1a23320d' } }}>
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
        <DialogContent sx={{ p: 2, maxHeight: '70vh', overflow: 'auto', bgcolor: '#fbfcfd' }}>
          {subjects.length === 0 ? (
            <Typography sx={{ py: 6, textAlign: 'center', color: '#64748b' }}>
              This semester has no subjects yet. Add them on the Semesters page first.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {subjects.map((subject) => {
                const g = groupByRole(subject)
                const hasLead = g.lead.length > 0
                const hasAssist = g.assist.length > 0
                const labIncomplete = subject.is_lab && (!hasLead || !hasAssist)
                return (
                  <Paper key={subject.subject_id} elevation={0} sx={{ border: '1px solid #e8edf2', borderRadius: '12px', bgcolor: '#fff', px: 2, py: 1.75 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#1a2332' }}>{subject.name}</Typography>
                      {subject.code && (
                        <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>({subject.code})</Typography>
                      )}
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

                    <RoleRow label="Theory teachers">
                      {g.theory.length === 0 && (
                        <AddTeacherButton saving={saving} label="Add teacher" onClick={(e) => openPicker(e, subject, 'theory')} />
                      )}
                      {g.theory.map((a) => (
                        <TeacherChip key={a.assignment_id} name={a.teacher_name} role="theory" saving={saving} onRemove={() => handleUnassign(subject, a)} />
                      ))}
                    </RoleRow>

                    {subject.is_lab && (
                      <>
                        <RoleRow label="Lab lead">
                          {g.lead.length === 0 && (
                            <AddTeacherButton saving={saving} label="Add lead" onClick={(e) => openPicker(e, subject, 'lead')} />
                          )}
                          {g.lead.map((a) => (
                            <TeacherChip key={a.assignment_id} name={a.teacher_name} role="lead" saving={saving} onRemove={() => handleUnassign(subject, a)} />
                          ))}
                        </RoleRow>
                        <RoleRow label="Lab assist">
                          {g.assist.length === 0 && (
                            <AddTeacherButton saving={saving} label="Add assist" onClick={(e) => openPicker(e, subject, 'assist')} />
                          )}
                          {g.assist.map((a) => (
                            <TeacherChip key={a.assignment_id} name={a.teacher_name} role="assist" saving={saving} onRemove={() => handleUnassign(subject, a)} />
                          ))}
                        </RoleRow>
                      </>
                    )}
                  </Paper>
                )
              })}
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
              <Typography variant="caption" sx={{ color: '#64748b' }}>
                {picker.subject.name}
              </Typography>
              <IconButton size="small" onClick={closePicker} sx={{ p: 0.25, color: '#64748b' }}>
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
              InputProps={{ startAdornment: <SearchIcon sx={{ fontSize: 16, color: '#64748b', mr: 0.5 }} /> }}
            />
            <Box sx={{ overflowY: 'auto', flex: 1, pr: 0.5 }}>
              {suggested.length === 0 && rest.length === 0 ? (
                <Typography variant="body2" sx={{ color: '#64748b', py: 1, textAlign: 'center' }}>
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
                    <Typography variant="caption" sx={{ display: 'block', color: '#64748b', fontWeight: 700, mt: 1, mb: 0.25, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: '0.05em' }}>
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

// Aligned role label + its pills/add-button on one wrapping row.
function RoleRow({ label, children }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap', mt: 1.25 }}>
      <Typography
        sx={{
          color: '#64748b',
          fontWeight: 700,
          fontSize: '0.62rem',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          width: 96,
          flexShrink: 0,
        }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  )
}

// Dashed pill that opens the teacher picker.
function AddTeacherButton({ saving, label, onClick }) {
  return (
    <Button
      size="small"
      disabled={saving}
      onClick={onClick}
      startIcon={<AddIcon sx={{ fontSize: 14 }} />}
      sx={{
        textTransform: 'none',
        fontWeight: 600,
        fontSize: '0.78rem',
        color: '#64748b',
        border: '1px dashed #cbd5e1',
        borderRadius: '999px',
        px: 1.25,
        py: 0.25,
        '&:hover': { color: '#2d6a6f', borderColor: '#2d6a6f', backgroundColor: '#2d6a6f0d', border: '1px dashed #2d6a6f' },
      }}
    >
      {label}
    </Button>
  )
}

// Assigned teacher as a rounded pill; role tone carries the meaning.
function TeacherChip({ name, role, saving, onRemove }) {
  const tone = ROLE_TONES[role]
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        borderRadius: '999px',
        pl: 1.25,
        pr: 0.25,
        py: 0.125,
        backgroundColor: tone.backgroundColor,
      }}
    >
      <Typography sx={{ fontSize: '0.8rem', lineHeight: 1.5, color: tone.color, fontWeight: tone.fontWeight }} title={name}>
        {name}
      </Typography>
      <IconButton
        size="small"
        disabled={saving}
        onClick={onRemove}
        title={`Remove ${name}`}
        sx={{ p: 0.25, color: tone.color, opacity: 0.55, '&:hover': { opacity: 1, color: '#ef4444', backgroundColor: '#ef444414' } }}
      >
        <CloseIcon sx={{ fontSize: 13 }} />
      </IconButton>
    </Box>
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
          <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.68rem' }}>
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