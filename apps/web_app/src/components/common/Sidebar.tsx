
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Building2,
    Gauge,
    ChartNoAxesCombined,
    FileText,
    Bell,
    FileBarChart,
    Droplets,
    CalendarDays,
    type LucideIcon,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { navigationConfig } from "../../navigation/navigationConfig";
import "./Sidebar.css";
const iconMap: Record<string, LucideIcon> = {
    LayoutDashboard,
    Users,
    Building2,
    Gauge,
    ChartNoAxesCombined,
    FileText,
    Bell,
    FileBarChart,
    Droplets,
    CalendarDays,
};

export default function Sidebar() {
    const { role, loading } = useAuth();

    if (loading || !role) {
        return null;
    }

    const navigationItems = navigationConfig[role];

    return (
        <aside className="sidebar">


            <nav className="sidebar-navigation">
                {navigationItems.map((item) => {
                    const Icon = iconMap[item.icon];

                    if (!Icon) return null;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? "active" : ""
                                }`
                            }
                        >
                            <Icon size={20} />
                            <span>{item.title}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}
