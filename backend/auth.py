from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import SessionLocal


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# --------------------------------
# JWT CONFIGURATION
# --------------------------------

SECRET_KEY = "employee-management-secret-key"

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 60


# --------------------------------
# PASSWORD HASHING
# --------------------------------

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# --------------------------------
# DATABASE
# --------------------------------

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# --------------------------------
# PASSWORD FUNCTIONS
# --------------------------------

def hash_password(password: str):

    return pwd_context.hash(password)


def verify_password(
    password: str,
    password_hash: str
):

    return pwd_context.verify(
        password,
        password_hash
    )


# --------------------------------
# CREATE JWT
# --------------------------------

def create_access_token(data: dict):

    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({
        "exp": expire
    })

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# --------------------------------
# REGISTER
# --------------------------------

@router.post("/register")
def register(
    name: str,
    email: str,
    password: str,
    db: Session = Depends(get_db)
):

    # Check existing user
    existing_user = db.execute(
        text("""
            SELECT id
            FROM users
            WHERE email = :email
        """),
        {
            "email": email
        }
    ).fetchone()

    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Hash password
    password_hash = hash_password(password)

    # Insert user
    result = db.execute(
        text("""
            INSERT INTO users
            (
                name,
                email,
                password_hash
            )
            VALUES
            (
                :name,
                :email,
                :password_hash
            )
            RETURNING id, name, email
        """),
        {
            "name": name,
            "email": email,
            "password_hash": password_hash
        }
    )

    user = result.fetchone()

    db.commit()

    return {
        "message": "User registered successfully",

        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


# --------------------------------
# LOGIN
# --------------------------------

@router.post("/login")
def login(
    email: str,
    password: str,
    db: Session = Depends(get_db)
):

    # Find user
    user = db.execute(
        text("""
            SELECT
                id,
                name,
                email,
                password_hash
            FROM users
            WHERE email = :email
        """),
        {
            "email": email
        }
    ).fetchone()

    # User not found
    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Verify password
    if not verify_password(
        password,
        user.password_hash
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Create JWT
    access_token = create_access_token({
        "sub": str(user.id),
        "email": user.email
    })

    return {

        "access_token": access_token,

        "token_type": "bearer",

        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }