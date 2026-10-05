from fastapi import APIRouter
from typing import List

router = APIRouter()

@router.get("/", response_model=List[dict])
def list_users():
    """List system users (Admin endpoint)."""
    return [
        {"id": "00000000-0000-0000-0000-000000000000", "email": "user@climaxiwin.org", "role": "researcher"}
    ]
