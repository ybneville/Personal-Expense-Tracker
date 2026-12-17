
import { useState } from "react";

type Page =
  | "Dashboard"
  | "Transactions"
  | "Categories"
  | "Reports"
  | "Settings";

type SidebarProps = {
  activePage: Page;
  onNavigate: (page: Page) => void;
};

function Sidebar({ activePage, onNavigate }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems: { name: Page; icon: string }[] = [
    { name: "Dashboard", icon: "◈" },
    { name: "Transactions", icon: "⇄" },
    { name: "Categories", icon: "▦" },
    { name: "Reports", icon: "▥" },
    { name: "Settings", icon: "⚙" },
  ];

  function handleNavigation(page: Page) {
    onNavigate(page);
    setMobileOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
      >
        {mobileOpen ? "✕" : "☰"}
      </button>

      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}
      >
        <div className="sidebar-brand">
          <div className="brand-icon">E</div>
          <h2>ExpenseFlow</h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`nav-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => handleNavigation(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>PERSONAL FINANCE</p>
          <span>Manage your money better.</span>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
