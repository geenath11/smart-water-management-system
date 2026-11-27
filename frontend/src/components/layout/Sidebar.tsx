
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Map,
  Droplets,
  ChartNoAxesCombined,
  Bell,
  Building2,
  FileText,
  Settings,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Campus Map", path: "/campus-map", icon: Map },
  { name: "Water Usage", path: "/water-usage", icon: Droplets },
  { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { name: "Alerts", path: "/alerts", icon: Bell },
  { name: "Buildings", path: "/buildings", icon: Building2 },
  { name: "Reports", path: "/reports", icon: FileText },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>Smart Water</h2>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
