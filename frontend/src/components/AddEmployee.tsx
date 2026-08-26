import { useState } from "react";

interface AddEmployeeProps {
  onEmployeeAdded: () => void;
  onCancel: () => void;
}

function AddEmployee({
  onEmployeeAdded,
  onCancel,
}: AddEmployeeProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [salary, setSalary] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Get JWT token
      const token = localStorage.getItem("access_token");

      console.log("JWT TOKEN:", token);

      if (!token) {
        setError(
          "Authentication token not found. Please login again."
        );
        return;
      }

      // Call backend
      const response = await fetch(
        "http://localhost:8000/employees",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },

          body: JSON.stringify({
            name: name,
            email: email,
            department: department,
            salary: Number(salary),
          }),
        }
      );

      const data = await response.json();

      console.log(
        "CREATE EMPLOYEE STATUS:",
        response.status
      );

      console.log(
        "CREATE EMPLOYEE RESPONSE:",
        data
      );

      // API error
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");

          throw new Error(
            "Your session has expired. Please login again."
          );
        }

        throw new Error(
          data.detail || "Failed to create employee"
        );
      }

      // Success
      console.log("Employee created successfully");

      // Clear form
      setName("");
      setEmail("");
      setDepartment("");
      setSalary("");

      // Tell parent to refresh employee list
      onEmployeeAdded();

    } catch (error) {
      console.error(
        "Create employee error:",
        error
      );

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Something went wrong.");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[500px] bg-gray-100 p-8">

      <div className="mx-auto max-w-2xl">

        {/* Header */}
        <div className="mb-6">

          <h2 className="text-2xl font-bold text-gray-900">
            Add New Employee
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter employee information below.
          </p>

        </div>

        {/* Form Card */}
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">

          {/* Error */}
          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* Employee Name */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Employee Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Enter employee name"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />

            </div>

            {/* Email */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="employee@example.com"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />

            </div>

            {/* Department */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Department
              </label>

              <input
                type="text"
                value={department}
                onChange={(event) =>
                  setDepartment(event.target.value)
                }
                placeholder="e.g. IT, HR, Finance"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />

            </div>

            {/* Salary */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Salary
              </label>

              <input
                type="number"
                value={salary}
                onChange={(event) =>
                  setSalary(event.target.value)
                }
                placeholder="Enter salary"
                min="0"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />

            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 pt-4">

              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading
                  ? "Adding..."
                  : "Add Employee"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}

export default AddEmployee;