import { useEffect, useState } from "react";

interface Employee {
    id: number;
    name: string;
    email: string;
    department: string;
    salary: number;
}

function EmployeeList () {
    const [employees, setEmployees] = useState<Employee[]>([]);

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const response = await fetch("http://localhost:8000/employees");
                const data = await response.json();
                setEmployees(data);
            } catch (error) {
                console.error("Error fetching employees:", error);
            }
        };

        fetchEmployees();
    }, []);

    return (
        <div>
            <h2>Employee List</h2>
            <ul>
                {employees.map((employee) => (
                    <li key={employee.id}>
                        <strong>{employee.name}</strong> - {employee.email}
                        <br />
                        Department: {employee.department}, Salary: ${employee.salary.toFixed(2)}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default EmployeeList;