import hashlib
import datetime
import jwt
from typing import Dict, Any, Optional
from fastapi import HTTPException, status
from app.database.database import SessionLocal
from app.models.user import User
from app.core.config import settings

def _hash_pw(password: str) -> str:
    return hashlib.sha256((password + settings.JWT_SECRET).encode('utf-8')).hexdigest()

class AuthService:
    """Service handling Database User Registration, Login & JWT session tokens."""

    @staticmethod
    def register_user(email: str, password: str, full_name: Optional[str] = None) -> Dict[str, Any]:
        """Register a new user into database."""
        db = SessionLocal()
        try:
            existing = db.query(User).filter(User.email == email.lower().strip()).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="An account with this email address already exists."
                )
            
            new_user = User(
                email=email.lower().strip(),
                hashed_password=_hash_pw(password),
                full_name=full_name or email.split("@")[0].capitalize(),
                role="user"
            )
            db.add(new_user)
            db.commit()
            db.refresh(new_user)

            token_data = {
                "sub": str(new_user.id),
                "email": new_user.email,
                "role": new_user.role,
                "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
            }
            token = jwt.encode(token_data, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

            return {
                "status": "user_created",
                "access_token": token,
                "token_type": "bearer",
                "user": {
                    "id": str(new_user.id),
                    "email": new_user.email,
                    "full_name": new_user.full_name,
                    "role": new_user.role
                },
                "message": "User registered successfully."
            }
        except HTTPException:
            db.rollback()
            raise
        except Exception as exc:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Registration error: {str(exc)}"
            )
        finally:
            db.close()

    @staticmethod
    def login_user(email: str, password: str) -> Dict[str, Any]:
        """Authenticate user credentials against database."""
        db = SessionLocal()
        try:
            hashed = _hash_pw(password)
            user = db.query(User).filter(User.email == email.lower().strip()).first()
            
            if not user or (user.hashed_password and user.hashed_password != hashed):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid email or password."
                )

            token_data = {
                "sub": str(user.id),
                "email": user.email,
                "role": user.role,
                "exp": datetime.datetime.utcnow() + datetime.timedelta(days=7)
            }
            token = jwt.encode(token_data, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

            return {
                "access_token": token,
                "token_type": "bearer",
                "user": {
                    "id": str(user.id),
                    "email": user.email,
                    "full_name": user.full_name or user.email,
                    "role": user.role
                }
            }
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Login error: {str(exc)}"
            )
        finally:
            db.close()

    @staticmethod
    def verify_token(token: str) -> Optional[Dict[str, Any]]:
        """Verify JWT token."""
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
            return payload
        except Exception:
            return None
