
type HeaderProps = {
    searchTerm: string;
    onSearchChange: (value: string) => void;
  };
  
  function Header({ searchTerm, onSearchChange }: HeaderProps) {
    return (
      <header className="dashboard-header">
        <div className="header-title">
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your financial overview.</p>
        </div>
  
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search transactions..."
            className="search-input"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
          />
  
          <button className="notification-button">
            ♧
          </button>
  
          <div className="user-profile">
            <div className="user-avatar">W</div>
  
            <div>
              <h4>Willy</h4>
              <span>Personal Account</span>
            </div>
          </div>
        </div>
      </header>
    );
  }
  
  export default Header;
  