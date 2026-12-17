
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
  const menuItems: { name: Page; icon: string }[] = [
    { name: "Dashboard", icon: "◈" },
    { name: "Transactions", icon: "⇄" },
    { name: "Categories", icon: "▦" },
    { name: "Reports", icon: "▥" },
    { name: "Settings", icon: "⚙" },
  ];

  return (
    <aside className="sidebar">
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
            onClick={() => onNavigate(item.name)}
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
  );
}

export default Sidebar;
