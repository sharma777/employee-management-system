import { useEffect, useMemo, useState } from "react";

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
}

const avatarColors = ["bg-emerald-600", "bg-cyan-600", "bg-blue-600", "bg-pink-600", "bg-amber-600"];

function EmployeeList({ onAddEmployee, onLogout }: EmployeeListProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          onLogout();
          return;
        }
        const response = await fetch("http://localhost:8000/employees", {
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

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-slate-100"><div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (error) return <div className="min-h-screen bg-slate-100 p-8"><div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"><h2 className="text-lg font-semibold">Unable to load employees</h2><p className="mt-1 text-sm">{error}</p></div></div>;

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
          <button type="button" onClick={onLogout} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20">
            Logout
          </button>
        </div>
      </nav>
      <header className="border-b border-slate-200 bg-white px-7 py-6 sm:px-10"><div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-3xl font-bold tracking-tight text-[#071b3a]">Employee List</h1><p className="mt-1 text-base text-slate-500">Manage and track your entire workforce in one place</p></div><div className="flex items-center gap-3"><button type="button" className="rounded-xl bg-slate-100 px-4 py-3 font-medium text-slate-700 hover:bg-slate-200">↓ <span className="ml-1">Export</span></button><button type="button" onClick={onAddEmployee} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-700"><span className="mr-2 text-lg">+</span>Add Employee</button></div></div></header>
      <main className="space-y-6 p-7 sm:p-10">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{metrics.map(([icon, label, value, color]) => <div key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className={`flex h-[52px] w-[52px] items-center justify-center rounded-xl text-xl font-semibold ${color}`}>{icon}</div><div><p className="text-sm text-slate-500">{label}</p><p className="mt-0.5 text-2xl font-bold text-slate-950">{value}</p></div></div>)}</section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between"><div className="relative w-full lg:max-w-sm"><span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, email, department..." className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div><div className="flex flex-wrap items-center gap-3"><select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500">{departments.map((department) => <option key={department}>{department}</option>)}</select><span className="text-sm text-slate-500">{filteredEmployees.length} / {employees.length}</span></div></div>
          {filteredEmployees.length === 0 ? <div className="p-12 text-center text-slate-500">No employees match your search.</div> : <div className="overflow-x-auto"><table className="w-full min-w-[800px]"><thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400"><tr>{["ID", "Employee", "Contact", "Department", "Status", "Salary"].map((heading) => <th key={heading} className="px-6 py-4">{heading} <span className="text-slate-300">↕</span></th>)}</tr></thead><tbody className="divide-y divide-slate-100">{filteredEmployees.map((employee, index) => <tr key={employee.id} className="hover:bg-slate-50"><td className="px-6 py-5 text-sm text-slate-400">#{employee.id}</td><td className="px-6 py-5"><div className="flex items-center gap-3"><div className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-white ${avatarColors[index % avatarColors.length]}`}>{employee.name.slice(0, 2).toUpperCase()}</div><span className="font-semibold text-slate-900">{employee.name}</span></div></td><td className="px-6 py-5 text-sm text-slate-600">{employee.email}</td><td className="px-6 py-5"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">• {employee.department}</span></td><td className="px-6 py-5"><span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">• Active</span></td><td className="px-6 py-5 font-mono text-sm font-semibold text-slate-900">${Number(employee.salary).toLocaleString()}<span className="block font-sans text-xs font-normal text-slate-400">/ year</span></td></tr>)}</tbody></table></div>}
        </section>
      </main>
    </div>
  );
}

export default EmployeeList;
