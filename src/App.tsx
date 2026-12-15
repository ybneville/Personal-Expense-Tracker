import Dashboard from "./pages/Dashboard";
import Sidebar from "./components/Sidebar";
import "./App.css";

function App() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Dashboard />
      </main>
    </div>
  );
}

export default App;