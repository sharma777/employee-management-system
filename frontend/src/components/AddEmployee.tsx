import { useEffect, useState } from "react";
import InputField from "./InputField";
import { getEmployeeFields } from "../services/api";
import type { EmployeeField } from "../types/employee";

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
  const [customFields, setCustomFields] = useState<EmployeeField[]>([]);
  const [customValues, setCustomValues] = useState<Record<number, string | boolean>>({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getEmployeeFields()
      .then((fields) => setCustomFields(fields.filter((field) => field.active)))
      .catch(() => setError("Unable to load custom employee fields."));
  }, []);

  const setCustomValue = (fieldId: number, value: string | boolean) => {
    setCustomValues((currentValues) => ({ ...currentValues, [fieldId]: value }));
  };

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
        "http://127.0.0.1:8000/employees",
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
            custom_fields: customValues,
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
      setCustomValues({});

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
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/35">
      <div className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-7 py-7">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Add Employee</h2>
            <p className="mt-1 text-sm text-slate-400">Fill in the details to onboard a new member</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close add employee form"
            className="rounded-xl bg-slate-100 px-3 py-2 text-2xl leading-none text-slate-500 hover:bg-slate-200"
          >
            &times;
          </button>
        </div>

        <div className="flex-1 px-7 py-7">
          <div className="mb-8 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white">?</div>
            <div>
              <p className="text-lg font-semibold text-slate-800">New Employee</p>
              <p className="text-sm text-slate-400">Role not set</p>
            </div>
          </div>

        {/* Form Card */}
        <div>

          {/* Error */}
          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          <form
            id="add-employee-form"
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            <InputField
              id="employee-name"
              label="Employee Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter employee name"
              required
            />

            <InputField
              id="employee-email"
              label="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="employee@example.com"
              required
            />

            <InputField
              id="employee-department"
              label="Department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="e.g. IT, HR, Finance"
              required
            />

            <InputField
              id="employee-salary"
              label="Salary"
              type="number"
              value={salary}
              onChange={(event) => setSalary(event.target.value)}
              placeholder="Enter salary"
              min="0"
              required
            />

            {customFields.map((field) => {
              const fieldId = `custom-field-${field.id}`;
              const value = customValues[field.id];

              if (field.field_type === "checkbox") {
                return <label key={field.id} htmlFor={fieldId} className="flex items-center gap-3 text-sm font-medium text-gray-700"><input id={fieldId} type="checkbox" checked={Boolean(value)} onChange={(event) => setCustomValue(field.id, event.target.checked)} className="h-4 w-4 accent-blue-600" />{field.field_name}{field.required ? " *" : ""}</label>;
              }

              if (field.field_type === "textarea") {
                return <label key={field.id} htmlFor={fieldId} className="block text-sm font-medium text-gray-700">{field.field_name}{field.required ? " *" : ""}<textarea id={fieldId} value={typeof value === "string" ? value : ""} onChange={(event) => setCustomValue(field.id, event.target.value)} required={field.required} className="mt-2 min-h-24 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200" /></label>;
              }

              const inputType = field.field_type === "phone" ? "tel" : field.field_type;
              return <InputField key={field.id} id={fieldId} label={`${field.field_name}${field.required ? " *" : ""}`} type={inputType} value={typeof value === "string" ? value : ""} onChange={(event) => setCustomValue(field.id, event.target.value)} required={field.required} />;
            })}

          </form>

        </div>
      </div>

      <div className="flex shrink-0 gap-4 border-t border-slate-100 bg-white px-7 py-5">
        <button type="button" onClick={onCancel} disabled={loading} className="flex-1 rounded-xl border border-slate-200 px-5 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
        <button type="submit" form="add-employee-form" disabled={loading} className="flex-1 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{loading ? "Adding..." : "✓  Add Employee"}</button>
      </div>

      </div>
    </div>
  );
}

export default AddEmployee;