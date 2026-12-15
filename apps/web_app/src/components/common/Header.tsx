
import { useAuth } from "../../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../services/firebase";
import {
    Bell,
    LogOut,
} from "lucide-react";
import "./Header.css";
const pageTitles: Record<string, string> = {
    "/admin/dashboard": "Dashboard",
    "/admin/users": "User Management",
    "/admin/buildings": "Building Management",
    "/admin/meters": "Meter Management",


    "/management/executive-overview": "Executive Overview",
    "/management/consumption-analytics": "Consumption Analytics",
    "/management/ai-demand-forecast": "AI Demand Forecast",
    "/management/water-allocation": "Water Allocation",
    "/management/events-occupancy": "Events & Occupancy",
    "/management/reports": "Reports",
    "/maintenance/dashboard": "Dashboard",
    "/maintenance/alerts": "Alerts",

    "/supervisor/dashboard": "Dashboard",
    "/supervisor/building-reports": "Building Reports",
};
const roleLabels: Record<string, string> = {
    admin: "System Administrator",
    management: "University Management",
    maintenance: "Maintenance Staff",
    supervisor: "Building Supervisor",
};

export default function Header() {
    const { user, userProfile, role } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const pageTitle =
        pageTitles[location.pathname] ?? "Smart Water Management";

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <header className="app-header">

            <div className="header-title">
                <h2>Smart Water Management System</h2>
            </div>

            <div className="header-actions">

                <button
                    type="button"
                    className="header-icon-button"
                    aria-label="Notifications"
                >
                    <Bell size={20} />
                </button>

                <div className="header-user">
                    <div className="user-avatar">
                        {(
                            userProfile?.displayName ||
                            user?.email ||
                            "U"
                        ).charAt(0).toUpperCase()}
                    </div>

                    <div className="user-details">
                        <span className="user-name">
                            {userProfile?.displayName ||
                                user?.email ||
                                "User"}
                        </span>

                        <span className="user-role">
                           {role
    ? roleLabels[role] ?? role
    : "User"}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                    title="Logout"
                >
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>

            </div>
        </header>
    );
}
