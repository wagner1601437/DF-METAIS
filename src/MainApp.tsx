import { useApp } from "./context/AppContext";
import PriceConsultPage from "./pages/PriceConsultPage";
import ProductsAdminPage from "./pages/ProductsAdminPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import UsersAdminPage from "./pages/UsersAdminPage";
import BackupPage from "./pages/BackupPage";
import SettingsPage from "./pages/SettingsPage";

export default function MainApp() {
  const { currentPage } = useApp();

  switch (currentPage) {
    case "products":
      return <ProductsAdminPage />;
    case "admin":
      return <AdminDashboardPage />;
    case "users":
      return <UsersAdminPage />;
    case "backup":
      return <BackupPage />;
    case "settings":
      return <SettingsPage />;
    case "consult":
    default:
      return <PriceConsultPage />;
  }
}
