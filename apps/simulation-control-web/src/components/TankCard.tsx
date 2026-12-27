import StatusBadge from "./StatusBadge";

export interface TankCardProps {
  tankId: string;
  tankName: string;
  level: number;
  capacity: number;
  status: string;
}

function TankCard({
  tankId,
  tankName,
  level,
  capacity,
  status,
}: TankCardProps) {
  const safeLevel = Math.max(0, Math.min(level, 100));

  return (
    <div className="tank-card">
      <div className="tank-card-header">
        <div>
          <h3>{tankName}</h3>
          <p>{tankId}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="tank-level">
        <span className="tank-level-value">{safeLevel.toFixed(1)}%</span>
        <span className="tank-capacity">
          Capacity: {capacity.toLocaleString()} L
        </span>
      </div>

      <div className="tank-progress-track">
        <div
          className="tank-progress-fill"
          style={{ width: `${safeLevel}%` }}
        />
      </div>
    </div>
  );
}

export default TankCard;
