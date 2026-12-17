import hashlib
import datetime
from typing import Dict, Any, Optional
from fastapi import HTTPException, status
from jose import jwt
from app.database.database import SessionLocal
from app.models.user import User
from app.core.config import settings

def _hash_pw(password: str) -> str:
    return hashlib.sha256((password + settings.JWT_SECRET).encode('utf-8')).hexdigest()

def verify_user_password(plain_password: str, hashed_password: Optional[str]) -> bool:
    """
    Verify password against stored hash without modifying or resetting passwords:
    1. Bcrypt hash format ($2b$, $2a$, $2y$)
    2. SHA-256 with JWT_SECRET (current default)
    3. Plain unsalted SHA-256 (legacy fallback)
    """
    if not hashed_password or not plain_password:
        return False

    # 1. Bcrypt hash format
    if hashed_password.startswith(("$2b$", "$2a$", "$2y$")):
        try:
            import bcrypt
            return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
        except Exception:
            try:
                from passlib.context import CryptContext
                pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
                return pwd_context.verify(plain_password, hashed_password)
            except Exception:
                pass

    # 2. SHA-256 with configured JWT_SECRET
    salted_hash = _hash_pw(plain_password)
    if hashed_password == salted_hash:
        return True

    # 3. Plain unsalted SHA-256
    plain_hash = hashlib.sha256(plain_password.encode('utf-8')).hexdigest()
    if hashed_password == plain_hash:
        return True

    return False

class AuthService:
    """Service handling Database User Registration, Login & JWT session tokens."""

    @staticmethod
    def register_user(email: str, password: str, full_name: Optional[str] = None) -> Dict[str, Any]:
        """Register a new user into database."""
        db = SessionLocal()
        try:
            clean_email = email.lower().strip()
            if not clean_email or "@" not in clean_email:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Please provide a valid email address."
                )

            if not password or len(password) < 6:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Password must be at least 6 characters long."
                )

            existing = db.query(User).filter(User.email == clean_email).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="An account with this email address already exists."
                )
            
            clean_name = full_name.strip() if full_name and full_name.strip() else clean_email.split("@")[0].capitalize()
            new_user = User(
                email=clean_email,
                hashed_password=_hash_pw(password),
                full_name=clean_name,
                role="user",
                is_active=True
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
            clean_email = email.lower().strip()
            user = db.query(User).filter(User.email == clean_email).first()
            
            if not user or not verify_user_password(password, user.hashed_password):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid email or password."
                )

            if hasattr(user, 'is_active') and user.is_active is False:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Account is deactivated. Please contact an administrator."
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
