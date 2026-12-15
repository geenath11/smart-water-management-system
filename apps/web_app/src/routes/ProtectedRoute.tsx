
import { Navigate, Outlet } from "react-router-dom";
import { useAuth, type UserRole } from "../context/AuthContext";

interface ProtectedRouteProps {
    allowedRoles: UserRole[];
}

export default function ProtectedRoute({
    allowedRoles,
}: ProtectedRouteProps) {
    const { user, role, loading } = useAuth();

   
    if (loading) {
        return <p>Checking permissions...</p>;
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
