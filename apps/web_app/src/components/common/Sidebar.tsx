
import { useEffect, useState } from "react";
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
    Menu,
    X,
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
    const [isOpen, setIsOpen] = useState(false);

    // Close sidebar when pressing Escape
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // Prevent background scrolling when mobile sidebar is open
    useEffect(() => {
        if (isOpen && window.innerWidth <= 768) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    if (loading || !role) {
        return null;
    }

    const navigationItems = navigationConfig[role];

    const closeSidebar = () => setIsOpen(false);

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                className="sidebar-menu-toggle"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={isOpen}
                aria-controls="main-sidebar"
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Background Overlay */}
            <div
                className={`sidebar-overlay ${isOpen ? "visible" : ""}`}
                onClick={closeSidebar}
                aria-hidden="true"
            />

            {/* Sidebar */}
            <aside
                id="main-sidebar"
                className={`sidebar ${isOpen ? "sidebar-open" : ""}`}
            >
                <nav className="sidebar-navigation">
                    {navigationItems.map((item) => {
                        const Icon = iconMap[item.icon];

                        if (!Icon) return null;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                onClick={closeSidebar}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                            >
                                <Icon size={20} />
                                <span>{item.title}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}
