from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database_saas import get_db
from app.services.crud import TeacherSubjectService, SubjectService
from app.schemas import schemas
from app.auth.dependencies import require_read_access, require_write_access
from app.models.models import User, Teacher, TeacherSubject

router = APIRouter(prefix="/teacher-subjects", tags=["teacher-subjects"])

@router.get("/all-mapping/", response_model=List[dict])
def get_all_teacher_subject_mapping(db: Session = Depends(get_db), current_user: User = Depends(require_read_access)):
    """Bulk: every subject→teacher assignment in one request (hierarchy canvas load)."""
    rows = (
        db.query(TeacherSubject.subject_id, Teacher)
        .join(Teacher, Teacher.id == TeacherSubject.teacher_id)
        .all()
    )
    return [
        {
            "subject_id": subject_id,
            "teacher": {
                "id": t.id,
                "name": t.name,
                "abbreviation": t.abbreviation,
                "designation": t.designation,
                "is_active": t.is_active,
            },
        }
        for subject_id, t in rows
    ]

@router.get("/{teacher_id}/subjects/", response_model=List[schemas.Subject])
def get_teacher_subjects(teacher_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_read_access)):
    """Get all subjects assigned to a teacher"""
    return TeacherSubjectService.get_teacher_subjects(db, teacher_id)

@router.get("/{teacher_id}/available-subjects/", response_model=List[schemas.Subject])
def get_available_subjects(teacher_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_read_access)):
    """Get all subjects NOT assigned to a teacher"""
    return TeacherSubjectService.get_available_subjects(db, teacher_id)

@router.post("/{teacher_id}/subjects/{subject_id}/")
def assign_subject_to_teacher(teacher_id: int, subject_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_write_access)):
    """Assign a subject to a teacher"""
    result = TeacherSubjectService.assign_subject(db, teacher_id, subject_id)
    return {"message": "Subject assigned successfully", "id": result.id}

@router.delete("/{teacher_id}/subjects/{subject_id}/")
def remove_subject_from_teacher(teacher_id: int, subject_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_write_access)):
    """Remove a subject from a teacher"""
    success = TeacherSubjectService.remove_subject(db, teacher_id, subject_id)
    if success:
        return {"message": "Subject removed successfully"}
    raise HTTPException(status_code=404, detail="Teacher-Subject relationship not found")

@router.get("/subject/{subject_id}/teachers/", response_model=List[schemas.Teacher])
def get_teachers_by_subject(subject_id: int, db: Session = Depends(get_db), current_user: User = Depends(require_read_access)):
    """Get all teachers who can teach a specific subject"""
    return TeacherSubjectService.get_teachers_by_subject(db, subject_id)
