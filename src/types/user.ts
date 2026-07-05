export type UserRole = "admin" | "user";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: UserRole;
  active: boolean;
  photoUrl?: string | null;
  createdAt?: string;
}

export interface UserFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  active: boolean;
  photoUrl: string;
}

export const emptyUserForm: UserFormData = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  role: "user",
  active: true,
  photoUrl: "",
};

export function getRoleLabel(role: UserRole): string {
  return role === "admin" ? "Administrador" : "Funcionário";
}

export function userToForm(user: UserRecord): UserFormData {
  return {
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    password: "",
    confirmPassword: "",
    role: user.role,
    active: user.active,
    photoUrl: user.photoUrl ?? "",
  };
}
