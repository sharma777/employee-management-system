import { useEffect, useState } from "react";

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  salary: number;
}

interface EmployeeListProps {
  onLogout: () => void;
}

function EmployeeList({ onLogout }: EmployeeListProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const token = localStorage.getItem("access_token");

        console.log(
          "TOKEN FROM LOCAL STORAGE:",
          token
        );

        if (!token) {
          setError(
            "Authentication token not found. Please login again."
          );

          onLogout();
          return;
        }

        const response = await fetch(
          "http://localhost:8000/employees",
          {
            method: "GET",

            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log(
          "EMPLOYEE API STATUS:",
          response.status
        );

        const data = await response.json();

        console.log(
          "EMPLOYEE API RESPONSE:",
          data
        );

        // JWT invalid / expired
        if (response.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");

          onLogout();

          return;
        }

        if (!response.ok) {
          throw new Error(
            data.detail ||
              "Failed to fetch employees"
          );
        }

        setEmployees(data);

      } catch (error) {
        console.error(
          "Error fetching employees:",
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

    fetchEmployees();
  }, [onLogout]);

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">

        <div className="text-center">

          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="text-gray-600">
            Loading employees...
          </p>

        </div>

      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="p-8">

        <div className="rounded-xl border border-red-200 bg-red-50 p-5">

          <h3 className="font-semibold text-red-700">
            Unable to load employees
          </h3>

          <p className="mt-1 text-sm text-red-600">
            {error}
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="p-8">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">

        <div>

          <h2 className="text-2xl font-bold text-gray-900">
            Employee List
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage all employees in your organization
          </p>

        </div>

        <div className="rounded-lg bg-blue-50 px-4 py-2">

          <span className="text-sm text-blue-600">
            Total Employees
          </span>

          <span className="ml-2 font-bold text-blue-700">
            {employees.length}
          </span>

        </div>

      </div>

      {/* No employees */}
      {employees.length === 0 ? (

        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center shadow-sm">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
            <span className="text-2xl">
              👥
            </span>
          </div>

          <h3 className="text-lg font-semibold text-gray-800">
            No employees found
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Add an employee to see them here.
          </p>

        </div>

      ) : (

        /* Table */
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-gray-50">

                <tr>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    ID
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Employee
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Email
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Department
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Salary
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {employees.map((employee) => (

                  <tr
                    key={employee.id}
                    className="transition hover:bg-gray-50"
                  >

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      #{employee.id}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">

                      <div className="flex items-center">

                        <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                          {employee.name
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <p className="font-medium text-gray-900">
                          {employee.name}
                        </p>

                      </div>

                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {employee.email}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">

                      <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                        {employee.department}
                      </span>

                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-gray-800">
                      ${Number(employee.salary).toFixed(2)}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      )}

    </div>
  );
}

export default EmployeeList;