import StatusBadge from "./StatusBadge";

export interface MeterTableRow {
  meterId: string;
  buildingName: string;
  tankId: string;
  flowRate: number;
  totalConsumption: number;
  status: string;
}

interface MeterTableProps {
  meters: MeterTableRow[];
}

function MeterTable({ meters }: MeterTableProps) {
  if (meters.length === 0) {
    return (
      <div className="empty-state">
        <p>No meter records available.</p>
      </div>
    );
  }

  return (
    <div className="meter-table-container">
      <table className="meter-table">
        <thead>
          <tr>
            <th>Meter ID</th>
            <th>Building</th>
            <th>Tank</th>
            <th>Flow Rate</th>
            <th>Total Consumption</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {meters.map((meter) => (
            <tr key={meter.meterId}>
              <td>{meter.meterId}</td>
              <td>{meter.buildingName}</td>
              <td>{meter.tankId}</td>
              <td>{meter.flowRate.toFixed(2)} L/min</td>
              <td>{meter.totalConsumption.toFixed(2)} L</td>
              <td>
                <StatusBadge status={meter.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default MeterTable;
