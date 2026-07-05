export type UserRole = "admin" | "user";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string | null;
  active?: boolean;
  photoUrl?: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type AppPage = "consult" | "products" | "admin" | "users" | "backup" | "settings";

export const ADMIN_PAGES: AppPage[] = ["products", "admin", "users", "backup", "settings"];

export const CATEGORIES = [
  { value: "varao", label: "Varão" },
  { value: "suporte", label: "Suporte" },
  { value: "ponteira", label: "Ponteira" },
  { value: "argola", label: "Argola" },
  { value: "trilho", label: "Trilho" },
  { value: "presilha", label: "Presilha" },
  { value: "terminal", label: "Terminal" },
] as const;

export const CORTINEIRO_UNITS = [
  { value: "", label: "Unidade padrão" },
  { value: "por barra", label: "Por barra" },
  { value: "por metro", label: "Por metro" },
] as const;

export const CONSUMIDOR_UNITS = [
  { value: "", label: "Unidade padrão" },
  { value: "por metro", label: "Por metro" },
] as const;

export function getCategoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
