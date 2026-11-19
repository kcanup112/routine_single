import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import {
  ReactFlow,
  ReactFlowProvider,
  Controls,
  MiniMap,
  Background,
  Panel,
  useNodesState,
  useEdgesState,
  useReactFlow,
  addEdge,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Menu,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  Tooltip,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import PersonRemoveIcon from '@mui/icons-material/PersonRemove'
import SchoolIcon from '@mui/icons-material/School'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import PersonIcon from '@mui/icons-material/Person'
import GroupsIcon from '@mui/icons-material/Groups'
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh'
import { useAuth } from '../contexts/AuthContext'
import { hierarchyService } from '../services/hierarchyService'
import { semesterSubjectService, teacherSubjectService, semesterService, classService, subjectService, teacherService, classRoutineService } from '../services/index'
import { buildFlowGraph } from '../utils/buildFlowGraph'
import { getLayoutedElements } from '../utils/dagreLayout'
import SemesterNode from '../components/flow/SemesterNode'
import SubjectNode from '../components/flow/SubjectNode'
import TeacherNode from '../components/flow/TeacherNode'
import ClassNode from '../components/flow/ClassNode'
import { AddSubjectDialog, AddTeacherDialog, ConfirmRemoveDialog } from '../components/flow/HierarchyDialogs'

const nodeTypes = {
  semester: SemesterNode,
  class: ClassNode,
  subject: SubjectNode,
  teacher: TeacherNode,
}

const EDGE_DEFAULTS = {
  type: 'smoothstep',
  animated: false,
  style: { stroke: '#94a3b8', strokeWidth: 1.5 },
  markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8', width: 16, height: 16 },
}

const miniMapNodeColor = (node) => {
  switch (node.type) {
    case 'semester': return '#1e3a5f'
    case 'class':    return '#9c27b0'
    case 'subject':  return '#42a5f5'
    case 'teacher':  return '#66bb6a'
    default:         return '#ccc'
  }
}

// Parse per-class node IDs:
//   sem-{semId}, cls-{clsId},
//   sub-{clsId}-{subId},
//   teacher-{clsId}-{subId}-{teacherId}
function parseNodeId(nodeId) {
  if (!nodeId) return {}
  const p = nodeId.split('-')
    if (p[0] === 'sem')     return { type: 'semester', semesterId: parseInt(p[1]) }
  if (p[0] === 'cls')     return { type: 'class',    classId:    parseInt(p[1]) }
  if (p[0] === 'sub')     return { type: 'subject',  classId:    parseInt(p[1]), subjectId:  parseInt(p[2]) }
  if (p[0] === 'teacher') return { type: 'teacher',  classId:    parseInt(p[1]), subjectId:  parseInt(p[2]), teacherId:  parseInt(p[3]) }
  return {}
}

// Parse per-class edge IDs:
//   e-SC-{semId}-{clsId}              semester → class
//   e-CS-{clsId}-{subId}              class    → subject
//   e-ST-{clsId}-{subId}-{teacherId}  subject  → teacher (class-scoped)
function parseEdgeId(edgeId) {
  if (!edgeId) return {}
  let m
  m = edgeId.match(/^e-SC-(\d+)-(\d+)$/)
  if (m) return { type: 'semester-class',  semesterId: parseInt(m[1]), classId:   parseInt(m[2]) }
  m = edgeId.match(/^e-CS-(\d+)-(\d+)$/)
  if (m) return { type: 'class-subject',   classId:    parseInt(m[1]), subjectId: parseInt(m[2]) }
  m = edgeId.match(/^e-ST-(\d+)-(\d+)-(\d+)$/)
  if (m) return { type: 'subject-teacher', classId:    parseInt(m[1]), subjectId: parseInt(m[2]), teacherId: parseInt(m[3]) }
  return {}
}

export default function AcademicHierarchy() {
  return (
    <ReactFlowProvider>
      <AcademicHierarchyCanvas />
    </ReactFlowProvider>
  )
}

function AcademicHierarchyCanvas() {
  const { isSchool } = useAuth()
  const school = isSchool()
  const { screenToFlowPosition } = useReactFlow()
  const [nodes, setNodes, onRawNodesChange] = useNodesState([])
  const [edges, setEdges, onRawEdgesChange] = useEdgesState([])

  // Perf: the internal store already tracks per-frame drag positions, so only
  // commit final positions (dragging=false) + structural changes to React state.
  // This avoids a full re-render on every mouse move while dragging nodes.
  const onNodesChange = useCallback((changes) => {
    onRawNodesChange(changes.filter((c) => !(c.type === 'position' && c.dragging)))
  }, [onRawNodesChange])
  const onEdgesChange = useCallback((changes) => {
    onRawEdgesChange(changes.filter((c) => !(c.type === 'position' && c.dragging)))
  }, [onRawEdgesChange])
  const [programmes, setProgrammes] = useState([])
  const [selectedProgramme, setSelectedProgramme] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [hierarchyData, setHierarchyData] = useState(null)

  // Add-node toolbar state
  const [addNodeType, setAddNodeType] = useState(null) // 'semester'|'class'|'subject'|'teacher'
  const [availableItems, setAvailableItems] = useState([])
  const [addNodeMenuAnchor, setAddNodeMenuAnchor] = useState(null)
  const [loadingItems, setLoadingItems] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [panelExpanded, setPanelExpanded] = useState(false)

  // Right-click context menu
  const [contextMenu, setContextMenu] = useState(null)
  const [contextNode, setContextNode] = useState(null)

  // Dialog state
  const [addSubjectOpen, setAddSubjectOpen] = useState(false)
  const [addTeacherOpen, setAddTeacherOpen] = useState(false)
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [dialogTarget, setDialogTarget] = useState(null)

  // Edge removal confirmation (subject/teacher links are shared — global effect)
  const [edgeRemoveOpen, setEdgeRemoveOpen] = useState(false)
  const [pendingEdges, setPendingEdges] = useState([])
  const edgeRemoveConfirmed = useRef(false)

  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const toast = useCallback((message, severity = 'success') => setSnackbar({ open: true, message, severity }), [])

  // E-key held -> click edge to delete
  const eKeyHeld = useRef(false)

  // Screen position of the last right-click — new nodes spawn at the cursor
  const contextAnchor = useRef({ x: 0, y: 0 })

  // Hide MiniMap while a node is dragged (it re-renders every node per frame)
  const [draggingNode, setDraggingNode] = useState(false)
  useEffect(() => {
    const onDown = (ev) => { if (ev.key === 'e' || ev.key === 'E') eKeyHeld.current = true }
    const onUp   = (ev) => { if (ev.key === 'e' || ev.key === 'E') eKeyHeld.current = false }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup',   onUp)
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp) }
  }, [])

  const loadData = useCallback(async (programmeId = null) => {
    setLoading(true)
    setError(null)
    try {
      const data = await hierarchyService.fetchHierarchyData(programmeId || null)
      setProgrammes(data.programmes)
      setHierarchyData(data)

      if (data.semesters.length === 0) {
        setNodes([])
        setEdges([])
        setLoading(false)
        return
      }

      const { nodes: rawNodes, edges: rawEdges } = buildFlowGraph(data)
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(rawNodes, rawEdges, 'TB')
      setNodes(layoutedNodes)
      setEdges(layoutedEdges)
    } catch (err) {
      console.error(err)
      setError('Failed to load academic hierarchy data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [setNodes, setEdges])

  useEffect(() => { loadData() }, [loadData])

  const handleProgrammeChange = (e) => {
    const val = e.target.value
    setSelectedProgramme(val)
    loadData(val || null)
  }

  // -- Add Node Toolbar ----------------------
  const openAddNodeMenu = async (event, type) => {
    setAddNodeMenuAnchor(event.currentTarget)
    setAddNodeType(type)
    setLoadingItems(true)
    try {
      const canvasIds = nodes.map((n) => n.id)
      let items = []
      if (type === 'semester') {
        const res = await semesterService.getAll({ limit: 10000 })
        items = res.data.filter((s) => !canvasIds.includes(`sem-${s.id}`))
      } else if (type === 'class') {
        const res = await classService.getAll({ limit: 10000 })
        items = res.data.filter((c) => c.is_active !== false && !canvasIds.includes(`cls-${c.id}`))
      } else if (type === 'subject') {
        const res = await subjectService.getAll({ limit: 10000 })
        items = res.data.filter((s) => s.is_active !== false)
      } else if (type === 'teacher') {
        const res = await teacherService.getAll({ limit: 10000 })
        items = res.data.filter((t) => t.is_active !== false)
      }
      setAvailableItems(items)
    } finally {
      setLoadingItems(false)
    }
  }

  const closeAddNodeMenu = () => {
    setAddNodeMenuAnchor(null)
    setAddNodeType(null)
    setAvailableItems([])
  }

  const handleAddNodeFromMenu = (item) => {
    closeAddNodeMenu()
    // cursor is on the toolbar, not the canvas — spawn near the viewport centre
    const center = screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
    const jitter = () => Math.random() * 80 - 40
    const spawnAt = () => ({ x: center.x + jitter(), y: center.y + jitter() })
    let newNode
    if (addNodeType === 'semester') {
      newNode = { id: `sem-${item.id}`, type: 'semester', data: { label: item.name, semester: item }, position: spawnAt() }
    } else if (addNodeType === 'class') {
      newNode = { id: `cls-${item.id}`, type: 'class', data: { label: item.name, section: item.section, classObj: item }, position: spawnAt() }
    } else if (addNodeType === 'subject') {
      newNode = { id: `sub-0-${item.id}-${Date.now()}`, type: 'subject', data: { label: item.name, subject: item }, position: spawnAt() }
    } else if (addNodeType === 'teacher') {
      newNode = { id: `teacher-0-0-${item.id}-${Date.now()}`, type: 'teacher', data: { label: item.name, teacher: item, load: '' }, position: spawnAt() }
    }
    if (newNode) setNodes((nds) => [...nds, newNode])
  }

  // Resolve the semester a class node is currently wired to on the canvas,
  // falling back to the class's own DB semester when no semester edge exists.
  // (classObj data can go stale after a semester→class re-link)
  const getCanvasSemesterId = useCallback((classNodeId) => {
    const scEdge = edges.find(
      (e) => e.target === classNodeId && parseEdgeId(e.id).type === 'semester-class'
    )
    if (scEdge) return parseEdgeId(scEdge.id).semesterId
    const clsNode = nodes.find((n) => n.id === classNodeId)
    return clsNode?.data?.classObj?.semester_id
  }, [edges, nodes])

  // -- Connect: semester->class, class->subject, subject->teacher via drag --
  const onConnect = useCallback(async (connection) => {
    const src = parseNodeId(connection.source)
    const tgt = parseNodeId(connection.target)
    if (src.type === 'semester' && tgt.type === 'class') {
      try {
        await classService.update(tgt.classId, { semester_id: src.semesterId })
        // keep the class node data in sync so later links use the new semester
        setNodes((nds) =>
          nds.map((n) =>
            n.id === connection.target
              ? { ...n, data: { ...n.data, classObj: { ...n.data.classObj, semester_id: src.semesterId } } }
              : n
          )
        )
        setEdges((eds) => addEdge({ ...connection, ...EDGE_DEFAULTS, id: `e-SC-${src.semesterId}-${tgt.classId}` }, eds))
        toast('Class linked to semester')
      } catch (e) { toast(e?.response?.data?.detail || 'Failed to link class', 'error') }
      return
    }
    if (src.type === 'class' && tgt.type === 'subject') {
      const semId = getCanvasSemesterId(connection.source)
      try {
        if (semId) await semesterSubjectService.addSubject(semId, tgt.subjectId)
        setEdges((eds) => addEdge({ ...connection, ...EDGE_DEFAULTS, id: `e-CS-${src.classId}-${tgt.subjectId}` }, eds))
        toast('Subject linked to class')
      } catch (e) { toast(e?.response?.data?.detail || 'Failed to link subject', 'error') }
      return
    }
    if (src.type === 'subject' && tgt.type === 'teacher') {
      try {
        await teacherSubjectService.assignSubject(tgt.teacherId, src.subjectId)
        setEdges((eds) => addEdge({ ...connection, ...EDGE_DEFAULTS, id: `e-ST-${src.classId}-${src.subjectId}-${tgt.teacherId}` }, eds))
        toast('Teacher linked to subject')
      } catch (e) { toast(e?.response?.data?.detail || 'Failed to link teacher', 'error') }
      return
    }
    toast('Connect: Semester→Class, Class→Subject, or Subject→Teacher', 'info')
  }, [setNodes, setEdges, toast, getCanvasSemesterId])

  // -- Delete edge: shared assignments need confirmation ------------------
  // Direct edge deletions (keyboard on selected edge, or E+click) open a
  // confirm dialog, because subject/teacher links affect every class.
  // Edges cascaded from a node deletion are skipped here (their endpoint
  // node is still selected) — onNodesDelete handles those DB cleanups.
  const requestEdgeRemoval = useCallback((edgeList) => {
    if (!edgeList.length) return
    edgeRemoveConfirmed.current = false
    setPendingEdges(edgeList)
    setEdgeRemoveOpen(true)
  }, [])

  const onEdgesDelete = useCallback((deletedEdges) => {
    if (!deletedEdges?.length) return
    const selectedNodeIds = new Set(nodes.filter((n) => n.selected).map((n) => n.id))
    const direct = deletedEdges.filter((e) => {
      const t = parseEdgeId(e.id).type
      if (t !== 'class-subject' && t !== 'subject-teacher') return false
      return !selectedNodeIds.has(e.source) && !selectedNodeIds.has(e.target)
    })
    requestEdgeRemoval(direct)
  }, [nodes, requestEdgeRemoval])

  const confirmEdgeRemove = async () => {
    edgeRemoveConfirmed.current = true
    for (const edge of pendingEdges) {
      const ep = parseEdgeId(edge.id)
      try {
        if (ep.type === 'class-subject') {
          const semesterId = getCanvasSemesterId(`cls-${ep.classId}`)
          if (semesterId) await semesterSubjectService.removeSubject(semesterId, ep.subjectId)
        } else if (ep.type === 'subject-teacher') {
          await teacherSubjectService.removeSubject(ep.teacherId, ep.subjectId)
        }
      } catch (e) {
        toast(e?.response?.data?.detail || 'Failed to remove connection', 'error')
      }
    }
    toast('Connection removed')
  }

  const cancelEdgeRemove = () => {
    if (edgeRemoveConfirmed.current) return
    // edges are already out of canvas state — put them back
    setEdges((eds) => [...eds, ...pendingEdges])
  }

  // -- E + click edge -> delete it -------------------------------------
  const onEdgeClick = useCallback((_event, edge) => {
    if (!eKeyHeld.current) return
    setEdges((eds) => eds.filter((e) => e.id !== edge.id))
    // explicit E+click is always a direct edge deletion
    const t = parseEdgeId(edge.id).type
    if (t === 'class-subject' || t === 'subject-teacher') requestEdgeRemoval([edge])
  }, [requestEdgeRemoval, setEdges])

  // -- Delete node -> remove all its DB relationships -------------------
  const onNodesDelete = useCallback(async (deletedNodes) => {
    for (const node of deletedNodes) {
      const relatedEdges = edges.filter((e) => e.source === node.id || e.target === node.id)
      for (const edge of relatedEdges) {
        const ep = parseEdgeId(edge.id)
        try {
          if (ep.type === 'class-subject') {
            const semesterId = getCanvasSemesterId(`cls-${ep.classId}`)
            if (semesterId) await semesterSubjectService.removeSubject(semesterId, ep.subjectId)
          } else if (ep.type === 'subject-teacher') {
            await teacherSubjectService.removeSubject(ep.teacherId, ep.subjectId)
          }
        } catch {}
      }
      toast(`${node.data.label} removed`)
    }
  }, [edges, getCanvasSemesterId, toast])

  // -- Right-click context menu ------------------------------------------
  const onNodeContextMenu = useCallback((event, node) => {
    event.preventDefault()
    contextAnchor.current = { x: event.clientX, y: event.clientY }
    setContextMenu({ top: event.clientY, left: event.clientX })
    setContextNode(node)
  }, [])

  const closeContextMenu = () => { setContextMenu(null); setContextNode(null) }

  // Context actions: class->addSubject, subject->addTeacher, all->remove
  const handleContextAction = useCallback((action) => {
    if (!contextNode) return
    const parsed = parseNodeId(contextNode.id)
    if (action === 'add-subject') {
      // dialogTarget holds class info needed to add a subject
      setDialogTarget({ classId: parsed.classId, classObj: contextNode.data.classObj, label: contextNode.data.label })
      setAddSubjectOpen(true)
    } else if (action === 'add-teacher') {
      setDialogTarget({ subjectId: parsed.subjectId, classId: parsed.classId, subject: contextNode.data.subject, label: contextNode.data.label })
      setAddTeacherOpen(true)
    } else if (action === 'remove-from-canvas') {
      setNodes((nds) => nds.filter((n) => n.id !== contextNode.id))
      setEdges((eds) => eds.filter((e) => e.source !== contextNode.id && e.target !== contextNode.id))
    } else if (action === 'delete-relations') {
      setDialogTarget({ node: contextNode, parsed, label: contextNode.data.label })
      setRemoveDialogOpen(true)
    }
    closeContextMenu()
  }, [contextNode, setNodes, setEdges])

  // Add subject to class (right-click class -> Add Subject)
  const handleAddSubject = async (semesterId, subject) => {
    if (!semesterId || !subject) { toast('Class has no semester assigned', 'error'); return }
    await semesterSubjectService.addSubject(semesterId, subject.id)
    const classId = dialogTarget?.classId
    const newNodeId = `sub-${classId}-${subject.id}`
    // spawn at the cursor position where the class was right-clicked
    const at = screenToFlowPosition(contextAnchor.current)
    const newNode = {
      id: newNodeId,
      type: 'subject',
      data: { label: subject.name, subject },
      position: { x: at.x + 24, y: at.y + 24 },
    }
    const newEdge = { ...EDGE_DEFAULTS, id: `e-CS-${classId}-${subject.id}`, source: `cls-${classId}`, target: newNodeId }
    setNodes((nds) => [...nds, newNode])
    setEdges((eds) => [...eds, newEdge])
    toast('Subject added')
  }

  // Add teacher to subject (right-click subject -> Add Teacher)
  const handleAddTeacher = async (teacher, subjectId) => {
    if (!teacher) return
    await teacherSubjectService.assignSubject(teacher.id, subjectId)
    const classId = dialogTarget?.classId
    const newNodeId = `teacher-${classId}-${subjectId}-${teacher.id}`
    // spawn at the cursor position where the subject was right-clicked
    const at = screenToFlowPosition(contextAnchor.current)
    const newNode = {
      id: newNodeId,
      type: 'teacher',
      data: { label: teacher.name, teacher, load: '' },
      position: { x: at.x + 24, y: at.y + 24 },
    }
    const newEdge = { ...EDGE_DEFAULTS, id: `e-ST-${classId}-${subjectId}-${teacher.id}`, source: `sub-${classId}-${subjectId}`, target: newNodeId }
    setNodes((nds) => [...nds, newNode])
    setEdges((eds) => [...eds, newEdge])
    toast('Teacher assigned')
  }

  // -- Generate Routine from canvas hierarchy ---------------------------
  const handleGenerateRoutine = useCallback(async () => {
    const LOAD_STORAGE_KEY = 'kec_teacher_loads'
    let storedLoads = {}
    try { storedLoads = JSON.parse(localStorage.getItem(LOAD_STORAGE_KEY) || '{}') } catch {}

    // Find all class nodes on canvas
    const classNodes = nodes.filter((n) => n.type === 'class')
    if (classNodes.length === 0) {
      toast('No class nodes on canvas', 'warning')
      return
    }

    // Build assignment payload from canvas edges
    const assignments = classNodes.map((clsNode) => {
      const classId = parseNodeId(clsNode.id).classId

      // Find subject nodes connected to this class
      const subjectEdges = edges.filter((e) => e.source === clsNode.id)
      const subjects = subjectEdges.map((se) => {
        const subNode = nodes.find((n) => n.id === se.target && n.type === 'subject')
        if (!subNode) return null
        const { subjectId } = parseNodeId(subNode.id)

        // Find teacher nodes connected to this subject
        const teacherEdges = edges.filter((e) => e.source === subNode.id)
        const teachers = teacherEdges.map((te) => {
          const tNode = nodes.find((n) => n.id === te.target && n.type === 'teacher')
          if (!tNode) return null
          const { teacherId } = parseNodeId(tNode.id)
          const load = parseFloat(tNode.data?.load ?? storedLoads[tNode.id] ?? 0) || 0
          return { teacher_id: teacherId, load: Math.round(load) }
        }).filter(Boolean)

        return { subject_id: subjectId, teachers }
      }).filter(Boolean)

      return { class_id: classId, subjects }
    })

    // Remove classes with no subjects
    const payload = assignments.filter((a) => a.subjects.length > 0)
    if (payload.length === 0) {
      toast('No subject-teacher connections found on canvas', 'warning')
      return
    }

    setGenerating(true)
    try {
      const res = await classRoutineService.generate(payload)
      const { placed, unplaced, class_results, error } = res.data
      if (error) { toast(error, 'error'); return }
      const unplacedCount = unplaced?.length ?? 0
      if (unplacedCount > 0) {
        toast(`Generated ${placed} periods. ${unplacedCount} slot(s) could not be placed — timetable may be full.`, 'warning')
      } else {
        toast(`Routine generated: ${placed} periods across ${class_results?.length} class(es)`)
      }
    } catch (e) {
      toast(e?.response?.data?.detail || 'Failed to generate routine', 'error')
    } finally {
      setGenerating(false)
    }
  }, [nodes, edges, toast])

  const handleRemoveConfirm = async () => {
    const { node, parsed } = dialogTarget
    const relatedEdges = edges.filter((e) => e.source === node.id || e.target === node.id)
    for (const edge of relatedEdges) {
      const ep = parseEdgeId(edge.id)
      try {
        if (ep.type === 'class-subject') {
          const semesterId = getCanvasSemesterId(`cls-${ep.classId}`)
          if (semesterId) await semesterSubjectService.removeSubject(semesterId, ep.subjectId)
        } else if (ep.type === 'subject-teacher') {
          await teacherSubjectService.removeSubject(ep.teacherId, ep.subjectId)
        }
      } catch {}
    }
    setNodes((nds) => nds.filter((n) => n.id !== node.id))
    setEdges((eds) => eds.filter((e) => e.source !== node.id && e.target !== node.id))
    toast(`${dialogTarget.label} and its connections removed`)
  }

  // Existing teacher IDs for the add-teacher dialog (avoid duplicates)
  const existingTeacherIds = useMemo(() => {
    if (!dialogTarget?.subjectId) return []
    return nodes
      .filter((n) => n.type === 'teacher' && parseNodeId(n.id).classId === dialogTarget.classId && parseNodeId(n.id).subjectId === dialogTarget.subjectId)
      .map((n) => parseNodeId(n.id).teacherId)
  }, [nodes, dialogTarget])

  // Existing subject IDs for the add-subject dialog (avoid duplicates per class)
  const existingSubjectIds = useMemo(() => {
    if (!dialogTarget?.classId) return []
    return nodes
      .filter((n) => n.type === 'subject' && parseNodeId(n.id).classId === dialogTarget.classId)
      .map((n) => parseNodeId(n.id).subjectId)
  }, [nodes, dialogTarget])

  return (
    <Box sx={{ p: 3, height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.7rem' }}>
          Drag to select • Right-click to add • Hold E + click edge to delete
        </Typography>
        {!school && (
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Filter by Programme</InputLabel>
            <Select value={selectedProgramme} onChange={handleProgrammeChange} label="Filter by Programme">
              <MenuItem value="">All Programmes</MenuItem>
              {programmes.map((p) => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
            </Select>
          </FormControl>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      {/* Flow Canvas */}
      <Paper elevation={0} sx={{ flex: 1, borderRadius: 3, border: '1px solid #e2e8f0', overflow: 'hidden', position: 'relative' }}>
        {loading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <CircularProgress sx={{ color: '#6366f1' }} />
            <Typography sx={{ ml: 2, color: '#64748b' }}>Loading hierarchy...</Typography>
          </Box>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onEdgeClick={onEdgeClick}
            onEdgesDelete={onEdgesDelete}
            onNodesDelete={onNodesDelete}
            onNodeContextMenu={onNodeContextMenu}
            onNodeDrag={() => setDraggingNode(true)}
            onNodeDragStop={() => setDraggingNode(false)}
            nodeTypes={nodeTypes}
            onlyRenderVisibleElements
            deleteKeyCode={['Backspace', 'Delete']}
            selectionOnDrag
            panOnDrag={[1, 2]}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            minZoom={0.1}
            maxZoom={2}
          >
            <Controls style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
            {!draggingNode && <MiniMap nodeColor={miniMapNodeColor} nodeStrokeWidth={2} style={{ borderRadius: 8 }} pannable zoomable />}
            <Background variant="dots" gap={16} size={1} color="#e2e8f0" />

            {/* Add Node Toolbar - icon-only, expands on hover */}
            <Panel position="top-left">
              <Paper
                elevation={2}
                onMouseEnter={() => setPanelExpanded(true)}
                onMouseLeave={() => setPanelExpanded(false)}
                sx={{
                  p: 0.5,
                  borderRadius: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                  bgcolor: '#ffffffee',
                  backdropFilter: 'blur(4px)',
                  overflow: 'hidden',
                  transition: 'width 0.2s ease, min-width 0.2s ease',
                  width: panelExpanded ? 150 : 34,
                  minWidth: panelExpanded ? 150 : 34,
                }}
              >
                <Tooltip title={panelExpanded ? '' : 'Add Semester'} placement="right" disableHoverListener={panelExpanded}>
                  <Button size="small" variant="outlined"
                    onClick={(e) => openAddNodeMenu(e, 'semester')}
                    sx={{ borderColor: '#1e3a5f', color: '#1e3a5f', fontSize: '0.7rem', textTransform: 'none', justifyContent: 'flex-start', minWidth: 0, px: 0.5, whiteSpace: 'nowrap', overflow: 'hidden', '&:hover': { bgcolor: '#e8eaf6' } }}>
                    <SchoolIcon sx={{ fontSize: 16, flexShrink: 0 }} />
                    {panelExpanded && <Box component="span" sx={{ ml: 0.5, overflow: 'hidden' }}>+ Semester</Box>}
                  </Button>
                </Tooltip>
                <Tooltip title={panelExpanded ? '' : 'Add Class'} placement="right" disableHoverListener={panelExpanded}>
                  <Button size="small" variant="outlined"
                    onClick={(e) => openAddNodeMenu(e, 'class')}
                    sx={{ borderColor: '#7b1fa2', color: '#7b1fa2', fontSize: '0.7rem', textTransform: 'none', justifyContent: 'flex-start', minWidth: 0, px: 0.5, whiteSpace: 'nowrap', overflow: 'hidden', '&:hover': { bgcolor: '#f3e5f5' } }}>
                    <GroupsIcon sx={{ fontSize: 16, flexShrink: 0 }} />
                    {panelExpanded && <Box component="span" sx={{ ml: 0.5, overflow: 'hidden' }}>+ Class</Box>}
                  </Button>
                </Tooltip>
                <Tooltip title={panelExpanded ? '' : 'Add Subject'} placement="right" disableHoverListener={panelExpanded}>
                  <Button size="small" variant="outlined"
                    onClick={(e) => openAddNodeMenu(e, 'subject')}
                    sx={{ borderColor: '#1565c0', color: '#1565c0', fontSize: '0.7rem', textTransform: 'none', justifyContent: 'flex-start', minWidth: 0, px: 0.5, whiteSpace: 'nowrap', overflow: 'hidden', '&:hover': { bgcolor: '#e3f2fd' } }}>
                    <MenuBookIcon sx={{ fontSize: 16, flexShrink: 0 }} />
                    {panelExpanded && <Box component="span" sx={{ ml: 0.5, overflow: 'hidden' }}>+ Subject</Box>}
                  </Button>
                </Tooltip>
                <Tooltip title={panelExpanded ? '' : 'Add Teacher'} placement="right" disableHoverListener={panelExpanded}>
                  <Button size="small" variant="outlined"
                    onClick={(e) => openAddNodeMenu(e, 'teacher')}
                    sx={{ borderColor: '#2e7d32', color: '#2e7d32', fontSize: '0.7rem', textTransform: 'none', justifyContent: 'flex-start', minWidth: 0, px: 0.5, whiteSpace: 'nowrap', overflow: 'hidden', '&:hover': { bgcolor: '#e8f5e9' } }}>
                    <PersonIcon sx={{ fontSize: 16, flexShrink: 0 }} />
                    {panelExpanded && <Box component="span" sx={{ ml: 0.5, overflow: 'hidden' }}>+ Teacher</Box>}
                  </Button>
                </Tooltip>
                <Divider sx={{ my: 0.25 }} />
                <Tooltip title={panelExpanded ? '' : 'Generate Routine'} placement="right" disableHoverListener={panelExpanded}>
                  <span>
                    <Button size="small" variant="contained"
                      onClick={handleGenerateRoutine}
                      disabled={generating}
                      sx={{ bgcolor: '#6366f1', fontSize: '0.7rem', textTransform: 'none', justifyContent: 'flex-start', minWidth: 0, px: 0.5, whiteSpace: 'nowrap', overflow: 'hidden', width: '100%', '&:hover': { bgcolor: '#4f46e5' } }}>
                      {generating
                        ? <CircularProgress size={14} sx={{ color: '#fff', flexShrink: 0 }} />
                        : <AutoFixHighIcon sx={{ fontSize: 16, flexShrink: 0 }} />}
                      {panelExpanded && <Box component="span" sx={{ ml: 0.5, overflow: 'hidden' }}>{generating ? 'Generating…' : 'Generate Routine'}</Box>}
                    </Button>
                  </span>
                </Tooltip>
              </Paper>
            </Panel>
          </ReactFlow>
        )}
      </Paper>

      {/* Add Node Dropdown Menu */}
      <Menu open={Boolean(addNodeMenuAnchor)} anchorEl={addNodeMenuAnchor} onClose={closeAddNodeMenu}
        PaperProps={{ sx: { maxHeight: 320, minWidth: 220, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.12)' } }}>
        {loadingItems ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}><CircularProgress size={20} /></Box>
        ) : availableItems.length === 0 ? (
          <MenuItem disabled><Typography sx={{ fontSize: '0.875rem', color: '#94a3b8' }}>All already on canvas</Typography></MenuItem>
        ) : (
          availableItems.map((item) => (
            <MenuItem key={item.id} onClick={() => handleAddNodeFromMenu(item)}>
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: '0.875rem' }}>{item.name}</Typography>
                {item.section && <Typography sx={{ fontSize: '0.75rem', color: '#64748b' }}>{item.section}</Typography>}
              </Box>
            </MenuItem>
          ))
        )}
      </Menu>

      {/* Right-click Context Menu */}
      {contextMenu && contextNode && (
        <Menu open onClose={closeContextMenu} anchorReference="anchorPosition"
          anchorPosition={{ top: contextMenu.top, left: contextMenu.left }}
          slotProps={{ paper: { sx: { borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.12)', minWidth: 220 } } }}>
          {contextNode.type === 'class' && (
            <MenuItem onClick={() => handleContextAction('add-subject')}>
              <ListItemIcon><AddIcon sx={{ color: '#1565c0' }} /></ListItemIcon>
              <ListItemText>Add Subject to this Class</ListItemText>
            </MenuItem>
          )}
          {contextNode.type === 'subject' && (
            <MenuItem onClick={() => handleContextAction('add-teacher')}>
              <ListItemIcon><PersonAddIcon sx={{ color: '#2e7d32' }} /></ListItemIcon>
              <ListItemText>Add Teacher to this Subject</ListItemText>
            </MenuItem>
          )}
          {(contextNode.type === 'class' || contextNode.type === 'subject') && <Divider />}
          <MenuItem onClick={() => handleContextAction('remove-from-canvas')}>
            <ListItemIcon><DeleteIcon sx={{ color: '#64748b' }} /></ListItemIcon>
            <ListItemText>Remove from canvas only</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => handleContextAction('delete-relations')}>
            <ListItemIcon><PersonRemoveIcon sx={{ color: '#d32f2f' }} /></ListItemIcon>
            <ListItemText sx={{ color: '#d32f2f' }}>Remove & delete all connections</ListItemText>
          </MenuItem>
        </Menu>
      )}

      {/* Add Subject Dialog (right-click class) */}
      <AddSubjectDialog
        open={addSubjectOpen}
        onClose={() => setAddSubjectOpen(false)}
        semester={{ id: dialogTarget?.classObj?.semester_id, name: dialogTarget?.label }}
        existingSubjectIds={existingSubjectIds}
        onConfirm={(semId, subject) => handleAddSubject(semId, subject)}
      />

      {/* Add Teacher Dialog (right-click subject) */}
      <AddTeacherDialog
        open={addTeacherOpen}
        onClose={() => setAddTeacherOpen(false)}
        subject={{ id: dialogTarget?.subjectId, name: dialogTarget?.label }}
        existingTeacherIds={existingTeacherIds}
        onConfirm={(teacher, subjectId) => handleAddTeacher(teacher, subjectId)}
      />

      {/* Confirm Remove Dialog */}
      <ConfirmRemoveDialog
        open={removeDialogOpen}
        onClose={() => setRemoveDialogOpen(false)}
        title="Remove & Delete Connections"
        message={`Remove "${dialogTarget?.label}" from canvas and delete all its database relationships?`}
        onConfirm={handleRemoveConfirm}
      />

      {/* Confirm Edge Removal Dialog (shared assignments have global effect) */}
      <ConfirmRemoveDialog
        open={edgeRemoveOpen}
        onClose={cancelEdgeRemove}
        title="Remove connection?"
        message={
          pendingEdges.length > 1
            ? `${pendingEdges.length} connections will be removed. Subject/teacher assignments are shared — this affects every class that uses them.`
            : parseEdgeId(pendingEdges[0]?.id)?.type === 'class-subject'
              ? 'Subjects are shared per semester — removing this connection removes the subject from ALL classes in that semester.'
              : 'Teacher assignments are global — removing this connection removes the teacher from this subject for ALL classes.'
        }
        onConfirm={confirmEdgeRemove}
      />

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
