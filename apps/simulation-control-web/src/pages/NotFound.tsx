
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="content-panel" style={{ textAlign: "center", padding: "55px 20px" }}>
      <h1 style={{ fontSize: "42px", marginBottom: "12px" }}>404</h1>
      <h2>Page not found</h2>
      <p style={{ color: "#64748b" }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/" style={{ color: "#1684c5", fontWeight: 600 }}>
        Return to Dashboard
      </Link>
    </div>
  );
}
