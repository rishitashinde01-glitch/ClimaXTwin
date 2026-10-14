from fastapi import APIRouter, Depends, HTTPException, Header, status
from typing import Optional
from sqlalchemy.orm import Session
from app.schemas.user import UserCreate, UserLogin
from app.services.auth_service import AuthService
from app.database.session import get_db
from app.models.user import User

router = APIRouter()

@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate):
    """Register a new user in database."""
    return AuthService.register_user(email=user_in.email, password=user_in.password, full_name=user_in.full_name)

@router.post("/login", response_model=dict)
def login(credentials: UserLogin):
    """Authenticate user credentials."""
    return AuthService.login_user(email=credentials.email, password=credentials.password)

@router.post("/logout", response_model=dict)
def logout():
    """Logout current user session."""
    return {"message": "Logged out successfully from session."}

@router.get("/me", response_model=dict)
def get_current_user_profile(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)):
    """Fetch profile of currently authenticated user."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header."
        )
    token = authorization.split("Bearer ")[1]
    payload = AuthService.verify_token(token)
    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token."
        )

    user_id = payload.get("sub")
    uid = None
    try:
        import uuid
        uid = uuid.UUID(str(user_id))
    except Exception:
        pass

    user = None
    if uid is not None:
        user = db.query(User).filter(User.id == uid).first()
    
    if not user and payload.get("email"):
        user = db.query(User).filter(User.email == payload.get("email").lower().strip()).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or session revoked."
        )

    return {
        "id": str(user.id),
        "email": user.email,
        "full_name": user.full_name or user.email,
        "role": user.role
    }
