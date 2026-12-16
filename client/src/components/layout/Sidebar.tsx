
import { NavLink } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Globe,
  ChartNoAxesCombined,
  AlertTriangle,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Monitors", path: "/monitors", icon: Globe },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { label: "Incidents", path: "/incidents", icon: AlertTriangle },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="brand">
        <Activity size={21} strokeWidth={1.8} />
        <span>frigga</span>
      </div>

      <div className="workspace-label">Workspace</div>

      <nav className="navigation">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={17} strokeWidth={1.7} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="user-details">
          <div className="avatar">
            {(user?.email?.[0] ?? "U").toUpperCase()}
          </div>
          <div className="user-info">
            <strong>{user?.email?.split("@")[0] ?? "User"}</strong>
            <span>{user?.email ?? "Signed in"}</span>
          </div>
        </div>

        <button className="logout-button" onClick={logout}>
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
