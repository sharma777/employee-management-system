import type { EmployeeField, EmployeeFieldInput } from "../types/employee";

export const API_URL = (
  import.meta.env.VITE_API_URL || "https://employee-management-system-8mly.onrender.com"
).replace(/\/$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/json", ...options?.headers },
    ...options,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to complete the request.");
  }

  return data as T;
}

export function getEmployeeFields() {
  return request<EmployeeField[]>("/employee-fields");
}

export async function createEmployeeField(field: EmployeeFieldInput) {
  const response = await request<{ field: EmployeeField }>("/employee-fields", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(field),
  });
  return response.field;
}

export async function updateEmployeeField(fieldId: number, field: EmployeeFieldInput & { active: boolean }) {
  const response = await request<{ field: EmployeeField }>(`/employee-fields/${fieldId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(field),
  });
  return response.field;
}

export function deleteEmployeeField(fieldId: number) {
  return request<{ message: string }>(`/employee-fields/${fieldId}`, { method: "DELETE" });
}