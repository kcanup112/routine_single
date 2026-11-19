"""
Single-tenant FastAPI Application
Routine Scheduler for a single educational institution
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from app.core.database_saas import engine, Base, SessionLocal
from app.core.config_saas import settings
import asyncio
import os
import logging
import traceback
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

# Import all models BEFORE create_all so tables are registered with Base
from app.models import models  # noqa: F401

# Initialize database (creates tables if not exist, skips existing ones)
# Wrapped in try/except to handle race condition when multiple workers start simultaneously
try:
    Base.metadata.create_all(bind=engine, checkfirst=True)
except Exception as e:
    logger.warning(f"Table creation skipped (likely race condition with another worker): {e}")

app = FastAPI(
    title="Routine Scheduler API",
    description="API for managing class schedules, teachers, and subjects",
    version="3.0.0",
    redirect_slashes=False
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.method} {request.url.path}: {exc}")
    logger.error(traceback.format_exc())
    return JSONResponse(status_code=500, content={"detail": str(exc)})

# Include API routers
from app.api.routes import (
    departments, teachers, subjects, schedules, programmes, 
    semesters, semester_subjects, classes, rooms, days, 
    periods, teacher_subjects, class_routines, class_subjects, auth, users, calendar, shifts, finance,
    notifications, email
)

app.include_router(auth.router, prefix="")
app.include_router(users.router, prefix="/api")
app.include_router(departments.router, prefix="")
app.include_router(programmes.router, prefix="")
app.include_router(semesters.router, prefix="")
app.include_router(classes.router, prefix="")
app.include_router(teachers.router, prefix="")
app.include_router(subjects.router, prefix="")
app.include_router(schedules.router, prefix="")
app.include_router(semester_subjects.router, prefix="")
app.include_router(rooms.router, prefix="")
app.include_router(days.router, prefix="")
app.include_router(shifts.router, prefix="")
app.include_router(periods.router, prefix="")
app.include_router(teacher_subjects.router, prefix="")
app.include_router(class_routines.router, prefix="")
app.include_router(class_subjects.router, prefix="")
app.include_router(calendar.router, prefix="/api/calendar", tags=["calendar"])
app.include_router(finance.router, prefix="/finance", tags=["finance"])
app.include_router(notifications.router, prefix="")
app.include_router(email.router, prefix="")

# ── Background maintenance: notification retention ─────────────────────────
# In-app notifications are a global broadcast feed (no per-user read flag),
# so retention is purely time-based: drop rows older than 30 days. Runs
# once at startup, then daily. Keeps the polled table small and the
# (count, max id) ETag query cheap.
_NOTIFICATION_RETENTION_DAYS = 30
_retention_task = None

def _delete_stale_in_app_notifications() -> int:
    """Delete in-app notifications older than the retention window.

    Returns the number of rows deleted.
    """
    cutoff = datetime.utcnow() - timedelta(days=_NOTIFICATION_RETENTION_DAYS)
    db = SessionLocal()
    try:
        deleted = (
            db.query(models.InAppNotification)
            .filter(models.InAppNotification.created_at < cutoff)
            .delete(synchronize_session=False)
        )
        db.commit()
        return deleted
    finally:
        db.close()

async def _notification_retention_loop():
    """Run notification retention once per day."""
    while True:
        try:
            deleted = _delete_stale_in_app_notifications()
            if deleted:
                logger.info(
                    f"Notification retention: deleted {deleted} in-app "
                    f"notification(s) older than {_NOTIFICATION_RETENTION_DAYS} days"
                )
        except Exception as e:
            logger.warning(f"Notification retention run failed: {e}")
        await asyncio.sleep(86_400)

@app.on_event("startup")
async def start_notification_retention():
    global _retention_task
    _retention_task = asyncio.create_task(_notification_retention_loop())

@app.on_event("shutdown")
async def stop_notification_retention():
    if _retention_task is not None:
        _retention_task.cancel()

@app.get("/")
def root():
    return {
        "message": "Routine Scheduler API",
        "version": "3.0.0",
        "environment": settings.ENVIRONMENT,
        "docs": "/docs"
    }

@app.get("/api/health")
def health_check():
    """Health check endpoint for Docker and monitoring"""
    return {
        "status": "healthy",
        "version": "3.0.0",
        "database": "connected" if engine else "disconnected"
    }

@app.get("/favicon.ico")
def favicon():
    """Return 204 No Content for favicon requests to avoid 404 errors"""
    return Response(status_code=204)

@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    return JSONResponse(
        status_code=404,
        content={"detail": "Endpoint not found"}
    )

@app.exception_handler(500)
async def internal_error_handler(request: Request, exc):
    logger.error(f"Internal server error on {request.url.path}: {exc}")
    error_msg = str(exc) if settings.DEBUG else "Internal server error"
    return JSONResponse(
        status_code=500,
        content={"detail": error_msg}
    )
