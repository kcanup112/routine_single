from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database_saas import get_db
from app.schemas import schemas
from app.auth.dependencies import require_read_access, require_write_access
from app.models.models import (
    User,
    Class,
    Subject,
    SemesterSubject,
    Teacher,
    TeacherSubject,
    ClassSubjectAssignment,
)

router = APIRouter(prefix="/class-subjects", tags=["class-subjects"])

VALID_ROLES = ('theory', 'lead', 'assist')


def _get_class_or_404(db: Session, class_id: int) -> Class:
    cls = db.query(Class).filter(Class.id == class_id).first()
    if not cls:
        raise HTTPException(status_code=404, detail="Class not found")
    return cls


def _get_semester_subject_or_400(db: Session, cls: Class, subject_id: int) -> SemesterSubject:
    ss = (
        db.query(SemesterSubject)
        .filter(
            SemesterSubject.semester_id == cls.semester_id,
            SemesterSubject.subject_id == subject_id,
            SemesterSubject.is_active != False,
        )
        .first()
    )
    if not ss:
        raise HTTPException(status_code=400, detail="Subject is not part of this class's semester")
    return ss


@router.get("/{class_id}/subjects/", response_model=List[dict])
def get_class_subject_assignments(
    class_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_read_access),
):
    """Class roster: every subject of the class's semester with its
    assigned teachers (lead/assist) and global suggestions (teachers
    who teach the subject per teacher_subjects)."""
    cls = _get_class_or_404(db, class_id)

    semester_subjects = (
        db.query(SemesterSubject, Subject)
        .join(Subject, Subject.id == SemesterSubject.subject_id)
        .filter(
            SemesterSubject.semester_id == cls.semester_id,
            SemesterSubject.is_active != False,
        )
        .order_by(Subject.name)
        .all()
    )

    assignments = (
        db.query(ClassSubjectAssignment, Teacher)
        .join(Teacher, Teacher.id == ClassSubjectAssignment.teacher_id)
        .filter(ClassSubjectAssignment.class_id == class_id)
        .order_by(Teacher.name)
        .all()
    )
    by_subject = {}
    for a, t in assignments:
        by_subject.setdefault(a.subject_id, []).append(
            {
                "assignment_id": a.id,
                "teacher_id": t.id,
                "teacher_name": t.name,
                "role": a.role,
            }
        )

    # Global suggestions: teachers who teach each subject (teacher_subjects mapping)
    suggested = {}
    for ts, t in (
        db.query(TeacherSubject, Teacher)
        .join(Teacher, Teacher.id == TeacherSubject.teacher_id)
        .all()
    ):
        suggested.setdefault(ts.subject_id, []).append(
            {"teacher_id": t.id, "teacher_name": t.name}
        )

    return [
        {
            "subject_id": s.id,
            "name": s.name,
            "code": s.code,
            "is_lab": bool(s.is_lab),
            "credit_hours": s.credit_hours,
            "assignments": by_subject.get(s.id, []),
            "suggested_teachers": suggested.get(s.id, []),
        }
        for ss, s in semester_subjects
    ]


@router.post("/{class_id}/subjects/{subject_id}/teachers/", response_model=schemas.ClassSubjectAssignmentResponse)
def assign_teacher(
    class_id: int,
    subject_id: int,
    payload: schemas.ClassSubjectAssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access),
):
    """Assign a teacher (lead or assist) to a subject for this class.
    Re-assigning an existing teacher updates their role."""
    cls = _get_class_or_404(db, class_id)
    _get_semester_subject_or_400(db, cls, subject_id)

    teacher = db.query(Teacher).filter(Teacher.id == payload.teacher_id).first()
    if not teacher:
        raise HTTPException(status_code=404, detail="Teacher not found")
    if payload.role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Role must be 'theory', 'lead' or 'assist'")

    existing = (
        db.query(ClassSubjectAssignment)
        .filter(
            ClassSubjectAssignment.class_id == class_id,
            ClassSubjectAssignment.subject_id == subject_id,
            ClassSubjectAssignment.teacher_id == payload.teacher_id,
        )
        .first()
    )
    if existing:
        existing.role = payload.role
        db.commit()
        db.refresh(existing)
        return existing

    assignment = ClassSubjectAssignment(
        class_id=class_id,
        subject_id=subject_id,
        teacher_id=payload.teacher_id,
        role=payload.role,
    )
    db.add(assignment)
    db.commit()
    db.refresh(assignment)
    return assignment


@router.delete("/{class_id}/subjects/{subject_id}/teachers/{teacher_id}")
def unassign_teacher(
    class_id: int,
    subject_id: int,
    teacher_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_write_access),
):
    """Remove a teacher from a subject's roster for this class."""
    assignment = (
        db.query(ClassSubjectAssignment)
        .filter(
            ClassSubjectAssignment.class_id == class_id,
            ClassSubjectAssignment.subject_id == subject_id,
            ClassSubjectAssignment.teacher_id == teacher_id,
        )
        .first()
    )
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    db.delete(assignment)
    db.commit()
    return {"deleted": assignment.id}
