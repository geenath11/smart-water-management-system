import { Bell, CircleUserRound } from "lucide-react";

export default function Topbar() {
  return (
    <header className="topbar">
      <div>
        <h3>Simulation Control Centre</h3>
        <p>Manage and monitor your water management system</p>
      </div>

      <div className="topbar-actions">
        <span className="environment-badge">
          Development Mode
        </span>

        <Bell size={20} />

        <CircleUserRound size={24} />
      </div>
    </header>
  );
}