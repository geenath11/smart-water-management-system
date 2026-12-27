interface StatusBadgeProps {
  status: string;
}

function StatusBadge({ status }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();

  const statusClass =
    normalizedStatus === "online" || normalizedStatus === "active"
      ? "success"
      : normalizedStatus === "offline" || normalizedStatus === "error"
      ? "danger"
      : normalizedStatus === "warning" || normalizedStatus === "maintenance"
      ? "warning"
      : "neutral";

  return (
    <span className={`status-badge status-${statusClass}`}>
      <span className="status-dot" />
      {status}
    </span>
  );
}

export default StatusBadge;
