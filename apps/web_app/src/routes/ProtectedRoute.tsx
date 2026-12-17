import { Navigate, Outlet } from "react-router-dom";
import { useAuth, type UserRole } from "../context/AuthContext";
import LoadingScreen from "../components/common/LoadingScreen/LoadingScreen";

interface ProtectedRouteProps {
    allowedRoles: UserRole[];
}

export default function ProtectedRoute({
    allowedRoles,
}: ProtectedRouteProps) {
    const { user, role, loading } = useAuth();

    if (loading) {
        return (
            <LoadingScreen message="Verifying your account permissions..." />
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!role) {
        return (
            <div>
                <h2>Access Denied</h2>
                <p>Your user profile or role could not be found.</p>
            </div>
        );
    }

    if (!allowedRoles.includes(role)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}