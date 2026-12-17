
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Categories from "./pages/Categories";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import Sidebar from "./components/Sidebar";
import Auth from "./pages/Auth";
import { supabase } from "./services/supabase";

import "./App.css";

type Page =
  | "Dashboard"
  | "Transactions"
  | "Categories"
  | "Reports"
  | "Settings";

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState<Page>("Dashboard");

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error.message);
      }

      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
    }
  }

  function renderPage() {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Transactions":
        return <Transactions />;

      case "Categories":
        return <Categories />;

      case "Reports":
        return <Reports />;

      case "Settings":
        return <Settings />;

      default:
        return <Dashboard />;
    }
  }

  if (loading) {
    return (
      <div className="auth-loading">
        Loading ExpenseFlow...
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            padding: "12px 20px",
          }}
        >
          <button onClick={handleLogout}>
            Sign Out
          </button>
        </div>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;
