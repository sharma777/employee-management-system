from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    status
)

from fastapi.middleware.cors import CORSMiddleware

from fastapi.security import OAuth2PasswordBearer

from jose import JWTError, jwt

from auth import router as auth_router

from database import SessionLocal

from models import Employee

from schemas import EmployeeCreate


app = FastAPI(
    title="Employee Management API",
    version="1.0.0"
)


# --------------------------------
# JWT CONFIG
# --------------------------------

SECRET_KEY = "employee-management-secret-key"

ALGORITHM = "HS256"


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)


# --------------------------------
# AUTHENTICATION
# --------------------------------

def get_current_user(
    token: str = Depends(oauth2_scheme)
):

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        email = payload.get("email")

        if user_id is None:

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token"
            )

        return {
            "id": user_id,
            "email": email
        }

    except JWTError:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )


# --------------------------------
# AUTH ROUTES
# --------------------------------

app.include_router(auth_router)


# --------------------------------
# CORS
# --------------------------------

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# --------------------------------
# HOME
# --------------------------------

@app.get("/")
def home():

    return {
        "message": "Employee Management API is running"
    }


# --------------------------------
# GET EMPLOYEES
# JWT REQUIRED
# --------------------------------

@app.get("/employees")
def get_employees(
    current_user=Depends(get_current_user)
):

    db = SessionLocal()

    try:

        employees = db.query(
            Employee
        ).all()

        return employees

    finally:

        db.close()


# --------------------------------
# CREATE EMPLOYEE
# JWT REQUIRED
# --------------------------------

@app.post("/employees")
def create_employee(
    employee: EmployeeCreate,
    current_user=Depends(get_current_user)
):

    db = SessionLocal()

    try:

        new_employee = Employee(

            name=employee.name,

            email=employee.email,

            department=employee.department,

            salary=employee.salary,
        )

        db.add(new_employee)

        db.commit()

        db.refresh(new_employee)

        return new_employee

    except Exception:

        db.rollback()

        raise

    finally:

        db.close()