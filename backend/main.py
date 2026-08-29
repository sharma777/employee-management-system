from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    status
)

from fastapi.middleware.cors import CORSMiddleware

from fastapi.security import OAuth2PasswordBearer

from jose import JWTError, jwt

import os

from auth import hash_password, router as auth_router

from employee_fields import router as employee_fields_router

from database import SessionLocal, engine

from sqlalchemy import text

from models import Employee

from schemas import EmployeeCreate, EmployeeUpdate




app = FastAPI(
    title="Employee Management API",
    version="1.0.0"
)


@app.on_event("startup")
def initialize_database():
    with engine.begin() as connection:
        connection.execute(
            text("""
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR NOT NULL,
                    email VARCHAR UNIQUE NOT NULL,
                    password_hash VARCHAR NOT NULL
                )
            """)
        )
        connection.execute(
            text("""
                CREATE TABLE IF NOT EXISTS employees (
                    id SERIAL PRIMARY KEY,
                    name VARCHAR NOT NULL,
                    email VARCHAR UNIQUE NOT NULL,
                    department VARCHAR NOT NULL,
                    salary DOUBLE PRECISION NOT NULL
                )
            """)
        )
        connection.execute(
            text("""
                CREATE TABLE IF NOT EXISTS employee_fields (
                    id SERIAL PRIMARY KEY,
                    field_name VARCHAR NOT NULL UNIQUE,
                    field_type VARCHAR NOT NULL,
                    required BOOLEAN NOT NULL DEFAULT FALSE,
                    show_in_list BOOLEAN NOT NULL DEFAULT TRUE,
                    active BOOLEAN NOT NULL DEFAULT TRUE,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
            """)
        )
        connection.execute(
            text("""
                CREATE TABLE IF NOT EXISTS employee_field_values (
                    id SERIAL PRIMARY KEY,
                    employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
                    field_id INTEGER NOT NULL REFERENCES employee_fields(id) ON DELETE CASCADE,
                    value TEXT,
                    UNIQUE (employee_id, field_id)
                )
            """)
        )
        connection.execute(
            text("""
                INSERT INTO users (name, email, password_hash)
                SELECT 'Administrator', 'admin@corp.io', :password_hash
                WHERE NOT EXISTS (
                    SELECT 1 FROM users WHERE email = 'admin@corp.io'
                )
            """),
            {"password_hash": hash_password("password123")}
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

app.include_router(employee_fields_router)
# --------------------------------
# CORS
# --------------------------------

cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,

    allow_origins=cors_origins,
    allow_origin_regex=r"https://.*",

    allow_credentials=False,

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
# UPDATE EMPLOYEE
# JWT REQUIRED
# --------------------------------

@app.put("/employees/{employee_id}")
def update_employee(
    employee_id: int,
    employee: EmployeeUpdate,
    current_user=Depends(get_current_user)
):

    db = SessionLocal()

    try:

        existing_employee = db.get(Employee, employee_id)

        if not existing_employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )

        existing_employee.name = employee.name
        existing_employee.email = employee.email
        existing_employee.department = employee.department
        existing_employee.salary = employee.salary

        db.commit()
        db.refresh(existing_employee)

        return existing_employee

    except Exception:

        db.rollback()

        raise

    finally:

        db.close()


# --------------------------------
# DELETE EMPLOYEE
# JWT REQUIRED
# --------------------------------

@app.delete("/employees/{employee_id}")
def delete_employee(
    employee_id: int,
    current_user=Depends(get_current_user)
):

    db = SessionLocal()

    try:

        existing_employee = db.get(Employee, employee_id)

        if not existing_employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )

        db.delete(existing_employee)
        db.commit()

        return {"message": "Employee deleted successfully"}

    except Exception:

        db.rollback()

        raise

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

        active_fields = db.execute(
            text("""
                SELECT id, required
                FROM employee_fields
                WHERE active = TRUE
            """)
        ).mappings().all()

        active_field_ids = {field["id"] for field in active_fields}
        unknown_field_ids = set(employee.custom_fields) - active_field_ids

        if unknown_field_ids:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="One or more custom fields are inactive or do not exist"
            )

        missing_required_field_ids = [
            field["id"]
            for field in active_fields
            if field["required"] and not str(employee.custom_fields.get(field["id"], "")).strip()
        ]

        if missing_required_field_ids:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Required custom fields are missing"
            )

        new_employee = Employee(

            name=employee.name,

            email=employee.email,

            department=employee.department,

            salary=employee.salary,
        )

        db.add(new_employee)

        db.flush()

        for field_id, value in employee.custom_fields.items():
            db.execute(
                text("""
                    INSERT INTO employee_field_values (employee_id, field_id, value)
                    VALUES (:employee_id, :field_id, :value)
                """),
                {
                    "employee_id": new_employee.id,
                    "field_id": field_id,
                    "value": str(value)
                }
            )

        db.commit()
        db.refresh(new_employee)

        return new_employee

    except Exception:

        db.rollback()

        raise

    finally:

        db.close()