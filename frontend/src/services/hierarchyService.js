import { semesterService, programmeService, classService } from './index'
import { semesterSubjectService, teacherSubjectService } from './index'

const EMPTY = { programmes: [], semesters: [], semesterClassesMap: {}, semesterSubjectsMap: {}, subjectTeachersMap: {} }

export const hierarchyService = {
  async fetchHierarchyData(programmeId = null) {
    // 1. Programmes
    const programmesRes = await programmeService.getAll({ limit: 10000 })
    const programmes = programmesRes.data

    // 2. Semesters (optionally filtered by programme)
    const semestersRes = programmeId
      ? await semesterService.getByProgramme(programmeId)
      : await semesterService.getAll({ limit: 10000 })
    const semesters = semestersRes.data

    if (semesters.length === 0) return { ...EMPTY, programmes, semesters }

    // 3. Bulk loads (3 parallel requests instead of one-per-semester / one-per-subject):
    //    all classes, all semester→subject pairs, all subject→teacher pairs
    const [classesRes, semSubsRes, teacherMapRes] = await Promise.all([
      classService.getAll({ limit: 10000 }).catch(() => ({ data: [] })),
      semesterSubjectService.getAll(),
      teacherSubjectService.getAllMapping(),
    ])

    const semesterClassesMap = {}
    classesRes.data
      .filter((c) => c.is_active !== false)
      .forEach((c) => {
        if (!c.semester_id) return
        if (!semesterClassesMap[c.semester_id]) semesterClassesMap[c.semester_id] = []
        semesterClassesMap[c.semester_id].push(c)
      })

    const semesterSubjectsMap = {}
    semSubsRes.data.forEach(({ semester_id, subject }) => {
      if (!semesterSubjectsMap[semester_id]) semesterSubjectsMap[semester_id] = []
      semesterSubjectsMap[semester_id].push(subject)
    })

    const subjectTeachersMap = {}
    teacherMapRes.data.forEach(({ subject_id, teacher }) => {
      if (!subjectTeachersMap[subject_id]) subjectTeachersMap[subject_id] = []
      subjectTeachersMap[subject_id].push(teacher)
    })

    return { programmes, semesters, semesterClassesMap, semesterSubjectsMap, subjectTeachersMap }
  },
}
