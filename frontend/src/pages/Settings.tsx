import { useEffect, useState } from "react";
import {
  createEmployeeField,
  deleteEmployeeField,
  getEmployeeFields,
  updateEmployeeField,
} from "../services/api";
import type { EmployeeField, EmployeeFieldInput, EmployeeFieldType } from "../types/employee";

interface SettingsProps {
  onClose: () => void;
}

const fieldTypes: { value: EmployeeFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "number", label: "Number" },
  { value: "phone", label: "Phone" },
  { value: "date", label: "Date" },
  { value: "dropdown", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
  { value: "textarea", label: "Text area" },
  { value: "password", label: "Password" },
];

const emptyForm: EmployeeFieldInput = {
  field_name: "",
  field_type: "text",
  required: false,
  show_in_list: true,
};

function labelForType(type: EmployeeFieldType) {
  return fieldTypes.find((fieldType) => fieldType.value === type)?.label ?? type;
}

function Settings({ onClose }: SettingsProps) {
  const [fields, setFields] = useState<EmployeeField[]>([]);
  const [form, setForm] = useState<EmployeeFieldInput>(emptyForm);
  const [editingField, setEditingField] = useState<EmployeeField | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getEmployeeFields()
      .then(setFields)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : "Unable to load fields."))
      .finally(() => setLoading(false));
  }, []);

  const openCreateForm = () => {
    setEditingField(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (field: EmployeeField) => {
    setEditingField(field);
    setForm({ field_name: field.field_name, field_type: field.field_type, required: field.required, show_in_list: field.show_in_list });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingField(null);
    setError("");
  };

  const saveField = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editingField) {
        const updatedField = await updateEmployeeField(editingField.id, { ...form, active: editingField.active });
        setFields((currentFields) => currentFields.map((field) => field.id === updatedField.id ? updatedField : field));
      } else {
        const newField = await createEmployeeField(form);
        setFields((currentFields) => [...currentFields, newField]);
      }
      closeForm();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save field.");
    } finally {
      setSaving(false);
    }
  };

  const removeField = async (field: EmployeeField) => {
    if (!window.confirm(`Delete ${field.field_name}?`)) return;
    setError("");
    try {
      await deleteEmployeeField(field.id);
      setFields((currentFields) => currentFields.filter((currentField) => currentField.id !== field.id));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete field.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/35">
      <section aria-label="Settings" className="flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-7 py-7">
          <div><h2 className="text-2xl font-bold text-slate-900">Settings</h2><p className="mt-1 text-sm text-slate-500">Configure your employee records</p></div>
          <button type="button" onClick={onClose} aria-label="Close settings" className="rounded-lg p-2 text-2xl leading-none text-slate-500 hover:bg-slate-100">&times;</button>
        </div>
        <div className="flex-1 p-7">
          <h3 className="text-lg font-bold text-slate-900">Employee Fields</h3>
          <p className="mt-1 text-sm text-slate-500">Manage the fields used in employee records.</p>
          {error && <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          {loading ? <div className="py-12 text-center text-sm text-slate-500">Loading fields...</div> : <div className="mt-6 overflow-hidden rounded-lg border border-slate-200">
            {fields.length === 0 ? <p className="p-6 text-center text-sm text-slate-500">No employee fields have been created yet.</p> : fields.map((field) => <div key={field.id} className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 last:border-0">
              <div className="min-w-0 flex-1"><p className="truncate font-semibold text-slate-800">{field.field_name}</p><p className="mt-0.5 text-xs text-slate-500">{labelForType(field.field_type)}{field.required ? " · Required" : ""}</p></div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${field.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{field.active ? "Active" : "Inactive"}</span>
              <button type="button" onClick={() => openEditForm(field)} aria-label={`Edit ${field.field_name}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600">Edit</button>
              <button type="button" onClick={() => removeField(field)} aria-label={`Delete ${field.field_name}`} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600">Delete</button>
            </div>)}
          </div>}
        </div>
        <div className="border-t border-slate-100 p-6"><button type="button" onClick={openCreateForm} className="w-full rounded-lg border border-blue-200 bg-blue-50 px-5 py-3 font-semibold text-blue-700 hover:bg-blue-100">+ Add Custom Field</button></div>
      </section>
      {showForm && <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/25 p-4"><form onSubmit={saveField} className="w-full max-w-md rounded-lg bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h3 className="text-xl font-bold text-slate-900">{editingField ? "Edit Field" : "Add Custom Field"}</h3><button type="button" onClick={closeForm} aria-label="Close field form" className="rounded-lg p-1 text-xl text-slate-500 hover:bg-slate-100">&times;</button></div><div className="mt-6 space-y-5"><label className="block text-sm font-semibold text-slate-700">Field Name<input required value={form.field_name} onChange={(event) => setForm({ ...form, field_name: event.target.value })} placeholder="Contact Number" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label><label className="block text-sm font-semibold text-slate-700">Field Type<select value={form.field_type} onChange={(event) => setForm({ ...form, field_type: event.target.value as EmployeeFieldType })} className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">{fieldTypes.map((fieldType) => <option key={fieldType.value} value={fieldType.value}>{fieldType.label}</option>)}</select></label><label className="flex items-center gap-3 text-sm text-slate-700"><input type="checkbox" checked={form.required} onChange={(event) => setForm({ ...form, required: event.target.checked })} className="h-4 w-4 accent-blue-600" />Required</label><label className="flex items-center gap-3 text-sm text-slate-700"><input type="checkbox" checked={form.show_in_list} onChange={(event) => setForm({ ...form, show_in_list: event.target.checked })} className="h-4 w-4 accent-blue-600" />Show in Employee List</label></div><div className="mt-8 flex justify-end gap-3"><button type="button" onClick={closeForm} disabled={saving} className="rounded-lg px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{saving ? "Saving..." : "Save Field"}</button></div></form></div>}
    </div>
  );
}

export default Settings;