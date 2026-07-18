"""Authentication routes: signup, login, logout, current user."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.schemas import SignupRequest, LoginRequest, TokenResponse, UserOut
from app.models.user import User
from app.services.auth_service import signup_user, authenticate_user, build_token_for_user
from app.utils.deps import get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/signup", response_model=TokenResponse)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    user = signup_user(payload, db)
    token = build_token_for_user(user)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(payload, db)
    token = build_token_for_user(user)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/logout")
def logout():
    # JWT is stateless - logout is handled client-side by discarding the token.
    return {"message": "Logged out successfully. Please discard your access token."}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
