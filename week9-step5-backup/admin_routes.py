
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import User
from auth.dependencies import require_admin

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"],
)


@router.get("/overview")
def get_admin_overview(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_users = db.query(User).count()

    active_users = (
        db.query(User)
        .filter(User.is_active.is_(True))
        .count()
    )

    admin_users = (
        db.query(User)
        .filter(User.role == "admin")
        .count()
    )

    student_users = (
        db.query(User)
        .filter(User.role == "student")
        .count()
    )

    return {
        "message": "Admin access verified.",
        "admin_username": admin.username,
        "statistics": {
            "total_users": total_users,
            "active_users": active_users,
            "admin_users": admin_users,
            "student_users": student_users,
        },
    }
