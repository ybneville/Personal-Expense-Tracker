function Sidebar() {
    return (
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">E</div>
          <h2>ExpenseFlow</h2>
        </div>
  
        <p className="menu-label">MENU</p>
  
        <nav className="sidebar-nav">
          <a className="nav-link active" href="#">
            <span>◈</span> Dashboard
          </a>
  
          <a className="nav-link" href="#">
            <span>⇄</span> Transactions
          </a>
  
          <a className="nav-link" href="#">
            <span>▦</span> Categories
          </a>
  
          <a className="nav-link" href="#">
            <span>▥</span> Reports
          </a>
  
          <a className="nav-link" href="#">
            <span>⚙</span> Settings
          </a>
        </nav>
  
        <div className="sidebar-footer">
          <p>PERSONAL FINANCE</p>
          <span>Manage your money better.</span>
        </div>
      </aside>
    );
  }
  
  export default Sidebar;