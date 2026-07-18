"""Business logic for user signup and login."""
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User
from app.models.schemas import SignupRequest, LoginRequest
from app.utils.security import hash_password, verify_password, create_access_token


def signup_user(payload: SignupRequest, db: Session) -> User:
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(payload: LoginRequest, db: Session) -> User:
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    return user


def build_token_for_user(user: User) -> str:
    return create_access_token(data={"sub": str(user.id), "email": user.email})
