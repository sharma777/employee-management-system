import { useState, type FormEvent } from "react";
import { API_URL } from "../services/api";

function EmployeeForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [salary, setSalary] = useState(0);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const employee = {
      name: name,
      email: email,
      department: department,
      salary: Number(salary),
    };

    try {
      const response = await fetch(`${API_URL}/employees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(employee),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to create employee: ${response.status}`
        );
      }

      const data = await response.json();

      console.log("Employee created:", data);

      alert("Employee added successfully!");

      setName("");
      setEmail("");
      setDepartment("");
      setSalary(0);
    } catch (error) {
      console.error("Error creating employee:", error);
      alert("Failed to add employee");
    }
  };

  return (
    <div>
      <h2>Add Employee</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Name:</label>
          <br />

          <input
            type="text"
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <br />

        <div>
          <label htmlFor="email">Email:</label>
          <br />

          <input
            type="email"
            id="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <br />

        <div>
          <label htmlFor="department">Department:</label>
          <br />

          <input
            type="text"
            id="department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            required
          />
        </div>

        <br />

        <div>
          <label htmlFor="salary">Salary:</label>
          <br />

          <input
            type="number"
            id="salary"
            value={salary}
            onChange={(event) =>
              setSalary(Number(event.target.value))
            }
            min="1"
            required
          />
        </div>

        <br />

        <button type="submit">Add Employee</button>
      </form>
    </div>
  );
}

export default EmployeeForm;