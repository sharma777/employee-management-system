from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from auth import router as auth_router

from database import SessionLocal
from models import Employee
from schemas import EmployeeCreate


app = FastAPI()

app.include_router(auth_router)

# -----------------------------
# CORS
# -----------------------------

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


# -----------------------------
# HOME
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "Employee Management API is running"
    }


# -----------------------------
# GET ALL EMPLOYEES
# -----------------------------

@app.get("/employees")
def get_employees():

    db = SessionLocal()

    try:
        employees = db.query(Employee).all()
        return employees

    finally:
        db.close()


# -----------------------------
# CREATE EMPLOYEE
# -----------------------------

@app.post("/employees")
def create_employee(employee: EmployeeCreate):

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