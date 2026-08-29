import { useEffect, useMemo, useState } from "react";
import { API_URL } from "../services/api";

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  salary: number;
}

interface EmployeeListProps {
  onAddEmployee: () => void;
  onLogout: () => void;
  onOpenSettings: () => void;
}

const avatarColors = ["bg-emerald-600", "bg-cyan-600", "bg-blue-600", "bg-pink-600", "bg-amber-600"];

function EmployeeList({ onAddEmployee, onLogout, onOpenSettings }: EmployeeListProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          onLogout();
          return;
        }
        const response = await fetch(`${API_URL}/employees`, {
          headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          onLogout();
          return;
        }
        if (!response.ok) throw new Error(data.detail || "Failed to fetch employees");
        setEmployees(data);
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, [onLogout]);

  const departments = useMemo(() => ["All Departments", ...new Set(employees.map((employee) => employee.department))], [employees]);
  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesSearch = [employee.name, employee.email, employee.department].join(" ").toLowerCase().includes(query);
      const matchesDepartment = departmentFilter === "All Departments" || employee.department === departmentFilter;
      return matchesSearch && matchesDepartment;
    });
  }, [departmentFilter, employees, search]);
  const averageSalary = employees.length ? employees.reduce((total, employee) => total + Number(employee.salary), 0) / employees.length : 0;

  const updateEmployee = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingEmployee) return;
    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/employees/${editingEmployee.id}`, { method: "PUT", headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(editingEmployee) });
      const updatedEmployee = await response.json();
      if (!response.ok) throw new Error(updatedEmployee.detail || "Unable to update employee.");
      setEmployees((currentEmployees) => currentEmployees.map((employee) => employee.id === updatedEmployee.id ? updatedEmployee : employee));
      setEditingEmployee(null);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update employee.");
    } finally {
      setSaving(false);
    }
  };

  const deleteEmployee = async (employee: Employee) => {
    if (!window.confirm(`Delete ${employee.name}?`)) return;
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/employees/${employee.id}`, { method: "DELETE", headers: { Accept: "application/json", Authorization: `Bearer ${token}` } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Unable to delete employee.");
      setEmployees((currentEmployees) => currentEmployees.filter((currentEmployee) => currentEmployee.id !== employee.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete employee.");
    }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-slate-100"><div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (error && employees.length === 0) return <div className="min-h-screen bg-slate-100 p-8"><div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"><h2 className="text-lg font-semibold">Unable to load employees</h2><p className="mt-1 text-sm">{error}</p></div></div>;

  const metrics = [
    ["♧", "Total Employees", employees.length, "bg-blue-50 text-blue-600"],
    ["⌁", "Active Members", employees.length, "bg-emerald-50 text-emerald-600"],
    ["▥", "Departments", departments.length - 1, "bg-violet-50 text-violet-600"],
    ["$", "Avg. Salary", `$${Math.round(averageSalary).toLocaleString()}`, "bg-amber-50 text-amber-600"],
  ];

  return (
    <div className="min-h-screen bg-[#f1f5fb] text-slate-900">
      <nav className="flex items-center justify-between border-b border-slate-200 bg-[#183568] px-7 py-4 text-white sm:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-lg font-bold">C</div>
          <span className="text-xl font-bold tracking-tight">CorpHR</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold">Administrator</p>
            <p className="text-xs text-blue-200">Signed in</p>
          </div>
          <button type="button" onClick={onOpenSettings} className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white">
            Settings
          </button>
          <button type="button" onClick={onLogout} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20">
            Logout
          </button>
        </div>
      </nav>
      <header className="border-b border-slate-200 bg-white px-7 py-6 sm:px-10"><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-3xl font-bold tracking-tight text-[#071b3a]">Employee List</h1><p className="mt-1 text-base text-slate-500">Manage and track your entire workforce in one place</p></div><div className="flex items-center gap-3"><button type="button" className="rounded-xl bg-slate-100 px-4 py-3 font-medium text-slate-700 hover:bg-slate-200">↓ <span className="ml-1">Export</span></button><button type="button" onClick={onAddEmployee} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700"><span className="mr-2 text-lg">+</span>Add Employee</button></div></div></header>
      <main className="space-y-6 p-7 sm:p-10">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{metrics.map(([icon, label, value, color]) => <div key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className={`flex h-[52px] w-[52px] items-center justify-center rounded-xl text-xl font-semibold ${color}`}>{icon}</div><div><p className="text-sm text-slate-500">{label}</p><p className="mt-0.5 text-2xl font-bold text-slate-950">{value}</p></div></div>)}</section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between"><div className="relative w-full lg:max-w-sm"><span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, email, department..." className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div><div className="flex flex-wrap items-center gap-3"><select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500">{departments.map((department) => <option key={department}>{department}</option>)}</select><span className="text-sm text-slate-500">{filteredEmployees.length} / {employees.length}</span></div></div>
          {error && <div className="mx-5 mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          {filteredEmployees.length === 0 ? <div className="p-12 text-center text-slate-500">No employees match your search.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[920px]"><thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400"><tr>{["ID", "Employee", "Contact", "Department", "Status", "Salary", "Actions"].map((heading) => <th key={heading} className="px-6 py-4">{heading} {heading !== "Actions" && <span className="text-slate-300">↕</span>}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{filteredEmployees.map((employee, index) => <tr key={employee.id} className="hover:bg-slate-50"><td className="px-6 py-5 text-sm text-slate-400">#{employee.id}</td><td className="px-6 py-5"><div className="flex items-center gap-3"><div className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-white ${avatarColors[index % avatarColors.length]}`}>{employee.name.slice(0, 2).toUpperCase()}</div><span className="font-semibold text-slate-900">{employee.name}</span></div></td><td className="px-6 py-5 text-sm text-slate-600">{employee.email}</td><td className="px-6 py-5"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">• {employee.department}</span></td><td className="px-6 py-5"><span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">• Active</span></td><td className="px-6 py-5 font-mono text-sm font-semibold text-slate-900">${Number(employee.salary).toLocaleString()}<span className="block font-sans text-xs font-normal text-slate-400">/ year</span></td><td className="px-6 py-5"><div className="flex gap-2"><button type="button" onClick={() => setEditingEmployee(employee)} className="rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Edit</button><button type="button" onClick={() => deleteEmployee(employee)} className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Delete</button></div></td></tr>)}</tbody></table></div>}
        </section>
      </main>
      {editingEmployee && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4"><form onSubmit={updateEmployee} className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-xl font-bold text-slate-900">Edit Employee</h2><button type="button" onClick={() => setEditingEmployee(null)} aria-label="Close edit employee form" className="rounded-lg p-2 text-xl leading-none text-slate-500 hover:bg-slate-100">&times;</button></div><div className="mt-6 grid gap-4"><label className="text-sm font-medium text-slate-700">Employee Name<input required value={editingEmployee.name} onChange={(event) => setEditingEmployee({ ...editingEmployee, name: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label><label className="text-sm font-medium text-slate-700">Email<input required type="email" value={editingEmployee.email} onChange={(event) => setEditingEmployee({ ...editingEmployee, email: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label><label className="text-sm font-medium text-slate-700">Department<input required value={editingEmployee.department} onChange={(event) => setEditingEmployee({ ...editingEmployee, department: event.target.value })} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label><label className="text-sm font-medium text-slate-700">Salary<input required min="0" type="number" value={editingEmployee.salary} onChange={(event) => setEditingEmployee({ ...editingEmployee, salary: Number(event.target.value) })} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label></div><div className="mt-7 flex justify-end gap-3"><button type="button" onClick={() => setEditingEmployee(null)} disabled={saving} className="rounded-lg px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{saving ? "Saving..." : "Save Changes"}</button></div></form></div>}
    </div>
  );
}

export default EmployeeList;
