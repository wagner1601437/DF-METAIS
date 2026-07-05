import { useState, useCallback, useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import SplashScreen from "./components/SplashScreen";
import LoginScreen from "./components/LoginScreen";
import MainApp from "./MainApp";

type AppView = "splash" | "login" | "app";

function AppContent() {
  const [view, setView] = useState<AppView>("splash");
  const { user, loading } = useApp();

  useEffect(() => {
    if (loading) return;
    if (user && view === "login") setView("app");
    if (!user && view === "app") setView("login");
  }, [user, loading, view]);

  const handleSplashComplete = useCallback(() => {
    setView(user ? "app" : "login");
  }, [user]);

  const handleLogin = useCallback(() => {
    setView("app");
  }, []);

  if (loading && view !== "splash") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-df-navy">
        <div className="w-8 h-8 border-2 border-df-blue-glow/30 border-t-df-blue-glow rounded-full animate-spin" />
      </div>
    );
  }

  if (view === "splash") {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (view === "login" || !user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <MainApp key={user.id} />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
