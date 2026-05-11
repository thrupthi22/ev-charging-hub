from fastapi import APIRouter, HTTPException
from models.schemas import AuthRequest, AuthResponse
from repository.in_memory_db import UserRepository, credentials_db

router = APIRouter(prefix="/api/auth", tags=["Auth"])
user_repo = UserRepository()

@router.post("/signup", response_model=AuthResponse)
def signup(request: AuthRequest):
    username_lower = request.username.lower()
    if username_lower in credentials_db:
        raise HTTPException(status_code=400, detail="Username already exists")
    
    new_user = user_repo.create_user(username_lower, request.password)
    return AuthResponse(
        user_id=new_user.id, 
        username=new_user.name, 
        wallet_balance=new_user.wallet_balance,
        message="Signup successful!"
    )

@router.post("/login", response_model=AuthResponse)
def login(request: AuthRequest):
    username_lower = request.username.lower()
    
    # Check if user exists and password matches
    if username_lower not in credentials_db or credentials_db[username_lower] != request.password:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    user = user_repo.get_user_by_name(username_lower)
    return AuthResponse(
        user_id=user.id, 
        username=user.name, 
        wallet_balance=user.wallet_balance,
        message="Login successful!"
    )