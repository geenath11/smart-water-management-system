
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import { Droplets } from "lucide-react";
import { auth } from "../../services/firebase";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const result = await signInWithEmailAndPassword(
                auth,
                email.trim(),
                password
            );

            console.log("Login successful:", result.user.uid);

            // Navigate to the application home route
            navigate("/", { replace: true });

        } catch (error: unknown) {
            console.error("Login failed:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to log in."
            );
        } finally {
            setLoading(false);
        }
    };

  return (
    <div className="login-page">
        <div className="login-container">

            <div className="login-brand">
                <div className="login-brand-icon">
                    <Droplets size={34} />
                </div>

                <h1>Smart Water Management</h1>
                <p>University Water Monitoring System</p>
            </div>

            <div className="login-heading">
                <h2>Welcome Back</h2>
                <p>Sign in to access your dashboard.</p>
            </div>

            <form className="login-form" onSubmit={handleLogin}>

                <div className="login-field">
                    <label htmlFor="email">Email Address</label>

                    <input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="login-field">
                    <label htmlFor="password">Password</label>

                    <input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {error && (
                    <p className="login-error">{error}</p>
                )}

                <button
                    className="login-button"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Logging in..." : "Sign In"}
                </button>

            </form>

            <div className="login-footer">
                Smart Water Management System © 2026
            </div>

        </div>
    </div>
);
}
