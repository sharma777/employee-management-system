export type EmployeeFieldType =
  | "text"
  | "email"
  | "number"
  | "phone"
  | "date"
  | "dropdown"
  | "checkbox"
  | "textarea"
  | "password";

export interface EmployeeField {
  id: number;
  field_name: string;
  field_type: EmployeeFieldType;
  required: boolean;
  show_in_list: boolean;
  active: boolean;
  created_at: string;
}

export interface EmployeeFieldInput {
  field_name: string;
  field_type: EmployeeFieldType;
  required: boolean;
  show_in_list: boolean;
}