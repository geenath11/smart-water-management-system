
import { NavLink } from "react-router-dom";
import {
  Activity,
  Droplets,
  GitBranch,
  LayoutDashboard,
  Settings,
} from "lucide-react";

const navigation = [
  {
    heading: "OVERVIEW",
    items: [
      { name: "Dashboard", path: "/", icon: LayoutDashboard },
    ],
  },
  {
    heading: "SIMULATION CONTROLS",
    items: [
      { name: "Simulation Engines", path: "/simulation", icon: Activity },
      { name: "Water Supply Conditions", path: "/water-supply", icon: Droplets },
      { name: "Pipe Leakage Tests", path: "/pipe-leakage", icon: GitBranch },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <Droplets size={23} />
        </div>

        <div className="sidebar-brand-text">
          <h2>Aqua Atlas</h2>
          <span>Simulation Centre</span>
        </div>
      </div>

      <nav className="sidebar-navigation">
        {navigation.map((group) => (
          <div className="nav-group" key={group.heading}>
            <p className="nav-heading">{group.heading}</p>

            {group.items.map((item) => {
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
                  <Icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <Settings size={17} />
        <div>
          <strong>Development Environment</strong>
          <span>Simulation tools only</span>
        </div>
      </div>
    </aside>
  );
}
