
import { Outlet } from "react-router-dom";
// import { useLocation } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";

// const pageTitles: Record<string, string> = {
//   "/": "Overview",
//   "/monitors": "Monitors",
//   "/analytics": "Analytics",
//   "/incidents": "Incidents",
// };

export default function AppLayout() {
//   const location = useLocation();
//   const { user } = useAuth();

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-area">
        {/* <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{pageTitles[location.pathname] ?? "frigga"}</strong>
          </div>

          <div className="topbar-user">
            <span>{user?.email}</span>
          </div>
        </header> */}

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
