from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import SessionLocal
from field_schemas import (
    EmployeeFieldCreate,
    EmployeeFieldUpdate
)


router = APIRouter(
    prefix="/employee-fields",
    tags=["Employee Fields"]
)


# --------------------------------------------------
# DATABASE DEPENDENCY
# --------------------------------------------------

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# --------------------------------------------------
# GET ALL FIELDS
# --------------------------------------------------

@router.get("")
def get_employee_fields(
    db: Session = Depends(get_db)
):

    result = db.execute(
        text("""
            SELECT
                id,
                field_name,
                field_type,
                required,
                show_in_list,
                active,
                created_at
            FROM employee_fields
            ORDER BY id
        """)
    )

    fields = result.mappings().all()

    return fields


# --------------------------------------------------
# CREATE FIELD
# --------------------------------------------------

@router.post("")
def create_employee_field(
    field: EmployeeFieldCreate,
    db: Session = Depends(get_db)
):

    existing_field = db.execute(
        text("""
            SELECT id
            FROM employee_fields
            WHERE LOWER(field_name) = LOWER(:field_name)
        """),
        {
            "field_name": field.field_name
        }
    ).fetchone()

    if existing_field:

        raise HTTPException(
            status_code=400,
            detail="Field already exists"
        )

    allowed_types = [
        "text",
        "email",
        "number",
        "phone",
        "date",
        "dropdown",
        "checkbox",
        "textarea",
        "password"
    ]

    if field.field_type not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail=f"Invalid field type. Allowed types: {allowed_types}"
        )

    result = db.execute(
        text("""
            INSERT INTO employee_fields
            (
                field_name,
                field_type,
                required,
                show_in_list,
                active
            )
            VALUES
            (
                :field_name,
                :field_type,
                :required,
                :show_in_list,
                TRUE
            )
            RETURNING
                id,
                field_name,
                field_type,
                required,
                show_in_list,
                active,
                created_at
        """),
        {
            "field_name": field.field_name,
            "field_type": field.field_type,
            "required": field.required,
            "show_in_list": field.show_in_list
        }
    )

    new_field = result.mappings().one()

    db.commit()

    return {
        "message": "Employee field created successfully",
        "field": new_field
    }


# --------------------------------------------------
# UPDATE FIELD
# --------------------------------------------------

@router.put("/{field_id}")
def update_employee_field(
    field_id: int,
    field: EmployeeFieldUpdate,
    db: Session = Depends(get_db)
):

    existing_field = db.execute(
        text("""
            SELECT id
            FROM employee_fields
            WHERE id = :field_id
        """),
        {
            "field_id": field_id
        }
    ).fetchone()

    if not existing_field:

        raise HTTPException(
            status_code=404,
            detail="Employee field not found"
        )

    update_data = field.model_dump(
        exclude_unset=True
    )

    if not update_data:

        raise HTTPException(
            status_code=400,
            detail="No fields provided for update"
        )

    set_parts = []

    parameters = {
        "field_id": field_id
    }

    allowed_columns = [
        "field_name",
        "field_type",
        "required",
        "show_in_list",
        "active"
    ]

    for key, value in update_data.items():

        if key in allowed_columns:

            set_parts.append(
                f"{key} = :{key}"
            )

            parameters[key] = value

    if not set_parts:

        raise HTTPException(
            status_code=400,
            detail="Invalid update fields"
        )

    query = f"""
        UPDATE employee_fields
        SET {", ".join(set_parts)}
        WHERE id = :field_id
        RETURNING
            id,
            field_name,
            field_type,
            required,
            show_in_list,
            active,
            created_at
    """

    result = db.execute(
        text(query),
        parameters
    )

    updated_field = result.mappings().one()

    db.commit()

    return {
        "message": "Employee field updated successfully",
        "field": updated_field
    }


# --------------------------------------------------
# DELETE FIELD
# --------------------------------------------------

@router.delete("/{field_id}")
def delete_employee_field(
    field_id: int,
    db: Session = Depends(get_db)
):

    existing_field = db.execute(
        text("""
            SELECT id
            FROM employee_fields
            WHERE id = :field_id
        """),
        {
            "field_id": field_id
        }
    ).fetchone()

    if not existing_field:

        raise HTTPException(
            status_code=404,
            detail="Employee field not found"
        )

    db.execute(
        text("""
            DELETE FROM employee_fields
            WHERE id = :field_id
        """),
        {
            "field_id": field_id
        }
    )

    db.commit()

    return {
        "message": "Employee field deleted successfully"
    }