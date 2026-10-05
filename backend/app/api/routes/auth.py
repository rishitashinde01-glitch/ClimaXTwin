from fastapi import APIRouter, Depends, HTTPException, Header, status
from typing import Optional
from app.schemas.user import UserCreate, UserLogin
from app.services.auth_service import AuthService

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
def get_current_user_profile(authorization: Optional[str] = Header(None)):
    """Fetch profile of currently authenticated user."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header."
        )
    token = authorization.split("Bearer ")[1]
    payload = AuthService.verify_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token."
        )
    return {
        "id": payload.get("sub"),
        "email": payload.get("email"),
        "full_name": payload.get("email", "").split("@")[0].capitalize(),
        "role": payload.get("role", "user")
    }
