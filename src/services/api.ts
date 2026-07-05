import type { Product } from "../types/product";
import type { AuthResponse, User } from "../types/app";
import type { BackupFile } from "../types/backup";
import type { UserRecord } from "../types/user";

const API_BASE = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getToken(): string | null {
  return localStorage.getItem("df_metais_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const hasBody = options.body !== undefined && options.body !== null;
  if (hasBody && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Não foi possível conectar à API. Verifique se o servidor está rodando (npm run dev).",
      0
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({} as Record<string, string>))
    : ({} as Record<string, string>);

  if (!response.ok) {
    const fallback =
      response.status === 401 && path.endsWith("/auth/login")
        ? "E-mail ou senha inválidos"
        : response.status === 404
          ? `Recurso não encontrado (${path}). Verifique se a API está rodando em http://localhost:3001.`
          : response.status === 401
            ? "Sessão expirada. Faça login novamente."
            : response.status === 403
              ? "Acesso restrito a administradores."
              : response.status === 502 || response.status === 503
                ? "API indisponível. Execute npm run dev e aguarde o servidor iniciar."
                : "Erro na requisição";

    throw new ApiError(data.error || fallback, response.status);
  }

  return data as T;
}

export const api = {
  login(email: string, password: string): Promise<AuthResponse> {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  logout(): Promise<void> {
    return request("/auth/logout", { method: "POST" });
  },

  getMe(): Promise<{ user: User }> {
    return request("/auth/me");
  },

  getProducts(): Promise<Product[]> {
    return request("/products");
  },

  getProduct(id: string): Promise<Product> {
    return request(`/products/${id}`);
  },

  createProduct(data: Partial<Product> & Record<string, unknown>): Promise<Product> {
    return request("/products", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateProduct(id: string, data: Partial<Product> & Record<string, unknown>): Promise<Product> {
    return request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  deleteProduct(id: string): Promise<void> {
    return request(`/products/${id}`, { method: "DELETE" });
  },

  uploadImage(file: File): Promise<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append("image", file);
    return request("/products/upload", {
      method: "POST",
      body: formData,
    });
  },

  getBackups(): Promise<BackupFile[]> {
    return request("/backups");
  },

  createBackup(): Promise<BackupFile> {
    return request("/backups", {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  async downloadBackup(filename: string): Promise<void> {
    const token = getToken();
    let response: Response;

    try {
      response = await fetch(
        `${API_BASE}/backups/${encodeURIComponent(filename)}/download`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
    } catch {
      throw new ApiError(
        "Não foi possível conectar à API. Verifique se o servidor está rodando em http://localhost:3001.",
        0
      );
    }

    if (!response.ok) {
      const contentType = response.headers.get("content-type") ?? "";
      const data = contentType.includes("application/json")
        ? await response.json().catch(() => ({} as Record<string, string>))
        : ({} as Record<string, string>);
      throw new ApiError(data.error || "Erro ao baixar backup", response.status);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  restoreBackup(filename: string): Promise<{ success: boolean; message: string }> {
    return request(`/backups/${encodeURIComponent(filename)}/restore`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },

  getUsers(): Promise<UserRecord[]> {
    return request("/users");
  },

  getUser(id: string): Promise<UserRecord> {
    return request(`/users/${id}`);
  },

  createUser(data: Record<string, unknown>): Promise<UserRecord> {
    return request("/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateUser(id: string, data: Record<string, unknown>): Promise<UserRecord> {
    return request(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  deleteUser(id: string): Promise<void> {
    return request(`/users/${id}`, { method: "DELETE" });
  },

  uploadUserPhoto(file: File): Promise<{ photoUrl: string }> {
    const formData = new FormData();
    formData.append("photo", file);
    return request("/users/upload", {
      method: "POST",
      body: formData,
    });
  },
};

export { ApiError };
