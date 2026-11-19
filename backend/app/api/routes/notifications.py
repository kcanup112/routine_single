import time
from fastapi import APIRouter, BackgroundTasks, Depends, Header, HTTPException, Query, Response
from sqlalchemy import func
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.core.config_saas import settings
from app.core.database_saas import get_db
from app.auth.dependencies import require_read_access, require_write_access
from app.models.models import User, InAppNotification
from app.services.notification_service import (
    save_subscription, remove_subscription, get_in_app_notifications,
    send_push_to_all,
)

router = APIRouter(prefix="/notifications", tags=["notifications"])


# ── ETag support for polling ────────────────────────────────────────────
# The in-app feed is global and append-mostly. A cheap (count, max id)
# fingerprint lets unchanged polls return 304 with no payload. The
# fingerprint is cached for a few seconds so a burst of polls doesn't
# even reach the database.
_etag_cache: dict = {"fingerprint": None, "ts": 0.0}
_ETAG_TTL_SECONDS = 5.0


def _notifications_fingerprint(db: Session) -> str:
    now = time.monotonic()
    if _etag_cache["fingerprint"] is not None and now - _etag_cache["ts"] < _ETAG_TTL_SECONDS:
        return _etag_cache["fingerprint"]
    row = db.query(
        func.count(InAppNotification.id),
        func.max(InAppNotification.id),
    ).one()
    fingerprint = f"{row[0]}-{row[1] or 0}"
    _etag_cache["fingerprint"] = fingerprint
    _etag_cache["ts"] = now
    return fingerprint


# ---------- Schemas ----------

class PushSubscriptionRequest(BaseModel):
    endpoint: str
    keys: dict  # {"p256dh": "...", "auth": "..."}


class UnsubscribeRequest(BaseModel):
    endpoint: str


class InAppNotificationOut(BaseModel):
    id: int
    title: str
    body: Optional[str] = None
    url: Optional[str] = None
    tag: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Web Push endpoints ----------

@router.get("/vapid-public-key")
def get_vapid_public_key():
    """Return the VAPID public key so the frontend can subscribe to push."""
    if not settings.VAPID_PUBLIC_KEY:
        raise HTTPException(status_code=503, detail="Push notifications not configured")
    return {"publicKey": settings.VAPID_PUBLIC_KEY}


@router.post("/subscribe")
def subscribe(
    request: PushSubscriptionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_read_access),
):
    """Save a push subscription for the current user's device."""
    subscription_info = {
        "endpoint": request.endpoint,
        "keys": request.keys,
    }
    save_subscription(db, current_user.id, subscription_info)
    return {"message": "Subscribed successfully"}


@router.delete("/unsubscribe")
def unsubscribe(
    request: UnsubscribeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_read_access),
):
    """Remove a push subscription."""
    remove_subscription(db, request.endpoint)
    return {"message": "Unsubscribed successfully"}


# ---------- Broadcast (admin sends custom notice) ----------

class BroadcastRequest(BaseModel):
    title: str
    body: Optional[str] = ""


@router.post("/broadcast")
def broadcast_notice(
    request: BroadcastRequest,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_write_access),
):
    """Admin sends a custom notice to all users."""
    background_tasks.add_task(
        send_push_to_all,
        title=request.title,
        body=request.body or "",
        url="/dashboard",
        tag="notice",
    )
    return {"message": "Notice sent"}


# ---------- In-app notification endpoints (work over HTTP) ----------

@router.get("/in-app", response_model=List[InAppNotificationOut])
def list_in_app_notifications(
    since: Optional[str] = Query(None, description="ISO timestamp — return only newer notifications"),
    limit: int = Query(30, ge=1, le=100),
    if_none_match: Optional[str] = Header(None),
    db: Session = Depends(get_db),
    response: Response = None,
    current_user: User = Depends(require_read_access),
):
    """Return recent in-app notifications. Use `since` param for polling.

    Supports ETag/304 for pollers: if the feed is unchanged since the
    client's last fetch, responds 304 Not Modified with no payload, so
    repeated polls don't re-transfer (or re-render) the same list.
    """
    tag = f'"{_notifications_fingerprint(db)}"'
    if if_none_match and if_none_match.strip().strip('"') == tag.strip('"'):
        return Response(status_code=304, headers={"ETag": tag})
    response.headers["ETag"] = tag
    return get_in_app_notifications(db, since=since, limit=limit)


@router.delete("/in-app/{notification_id}")
def delete_in_app_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_read_access),
):
    """Delete a single in-app notification."""
    from app.models.models import InAppNotification
    row = db.query(InAppNotification).filter(InAppNotification.id == notification_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Notification not found")
    db.delete(row)
    db.commit()
    return {"message": "Deleted"}
