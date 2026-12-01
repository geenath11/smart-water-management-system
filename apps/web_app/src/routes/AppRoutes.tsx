
import {
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

// Route protection
import ProtectedRoute from "./ProtectedRoute";

// Layout
import RoleLayout from "../layouts/RoleLayout";

// Authentication
import Login from "../pages/auth/Login";

// Administrator pages
import AdminDashboard from "../pages/admin/Dashboard";
import UserManagement from "../pages/admin/UserManagement";
import BuildingManagement from "../pages/admin/BuildingManagement";
import MeterManagement from "../pages/admin/MeterManagement";

// Management pages
import ManagementDashboard from "../pages/management/Dashboard";
import Analytics from "../pages/management/Analytics";
import Reports from "../pages/management/Reports";

// Maintenance pages
import MaintenanceDashboard from "../pages/maintenance/Dashboard";
import Alerts from "../pages/maintenance/Alerts";

// Supervisor pages
import SupervisorDashboard from "../pages/supervisor/Dashboard";
import BuildingReports from "../pages/supervisor/BuildingReports";

export default function AppRoutes() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />

            {/* Administrator routes */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route element={<RoleLayout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<UserManagement />} />
                    <Route path="/admin/buildings" element={<BuildingManagement />} />
                    <Route path="/admin/meters" element={<MeterManagement />} />
                </Route>
            </Route>

            {/* University Management routes */}
            <Route element={<ProtectedRoute allowedRoles={["management"]} />}>
                <Route element={<RoleLayout />}>
                    <Route path="/management/dashboard" element={<ManagementDashboard />} />
                    <Route path="/management/analytics" element={<Analytics />} />
                    <Route path="/management/reports" element={<Reports />} />
                </Route>
            </Route>

            {/* Maintenance routes */}
            <Route element={<ProtectedRoute allowedRoles={["maintenance"]} />}>
                <Route element={<RoleLayout />}>
                    <Route path="/maintenance/dashboard" element={<MaintenanceDashboard />} />
                    <Route path="/maintenance/alerts" element={<Alerts />} />
                </Route>
            </Route>

            {/* Building Supervisor routes */}
            <Route element={<ProtectedRoute allowedRoles={["supervisor"]} />}>
                <Route element={<RoleLayout />}>
                    <Route path="/supervisor/dashboard" element={<SupervisorDashboard />} />
                    <Route path="/supervisor/building-reports" element={<BuildingReports />} />
                </Route>
            </Route>

            {/* Default route */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Unknown routes */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

function HomeRedirect() {
    const { user, role, loading } = useAuth();

    if (loading) {
        return <p>Loading application...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!role) {
        return (
            <div>
                <h2>Access Denied</h2>
                <p>User role not found.</p>
            </div>
        );
    }

    return <Navigate to={`/${role}/dashboard`} replace />;
}
