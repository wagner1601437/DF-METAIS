import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "../types/product";
import type { AppPage, User } from "../types/app";
import { ADMIN_PAGES } from "../types/app";
import { api } from "../services/api";

interface AppContextValue {
  user: User | null;
  products: Product[];
  loading: boolean;
  currentPage: AppPage;
  setCurrentPage: (page: AppPage) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProducts: () => Promise<void>;
  isAdmin: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPageState] = useState<AppPage>("consult");

  const setCurrentPage = useCallback(
    (page: AppPage) => {
      if (ADMIN_PAGES.includes(page) && user?.role !== "admin") {
        setCurrentPageState("consult");
        return;
      }
      setCurrentPageState(page);
    },
    [user]
  );

  useEffect(() => {
    if (!loading && user?.role !== "admin" && ADMIN_PAGES.includes(currentPage)) {
      setCurrentPageState("consult");
    }
  }, [loading, user, currentPage]);

  const refreshProducts = useCallback(async () => {
    const data = await api.getProducts();
    setProducts(data);
  }, []);

  useEffect(() => {
    async function init() {
      const token = localStorage.getItem("df_metais_token");
      try {
        if (token) {
          const { user: me } = await api.getMe();
          setUser(me);
        }
        await refreshProducts();
      } catch {
        localStorage.removeItem("df_metais_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [refreshProducts]);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user: loggedUser } = await api.login(email, password);
    localStorage.setItem("df_metais_token", token);
    setUser(loggedUser);
    setCurrentPageState("consult");
    await refreshProducts();
  }, [refreshProducts]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem("df_metais_token");
    setUser(null);
    setCurrentPageState("consult");
  }, []);

  const isAdmin = user?.role === "admin";

  const value = useMemo(
    () => ({
      user,
      products,
      loading,
      currentPage,
      setCurrentPage,
      login,
      logout,
      refreshProducts,
      isAdmin,
    }),
    [user, products, loading, currentPage, login, logout, refreshProducts, isAdmin]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export function getProductById(products: Product[], id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
