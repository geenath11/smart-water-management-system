
import {
  Play,
  Square,
  RefreshCw,
  Activity,
  Droplets,
  Clock,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import useSimulation from "../hooks/useSimulation";
import type { SimulationType } from "../types/simulation.types";

interface SimulationCardProps {
  title: string;
  description: string;
  meterCount: string;
  type: SimulationType;
  running: boolean;
  starting: boolean;
  activeAction: string | null;
  onControl: (type: SimulationType, action: "start" | "stop") => void;
}

function SimulationCard({
  title,
  description,
  meterCount,
  type,
  running,
  starting,
  activeAction,
  onControl,
}: SimulationCardProps) {
  const startKey = `${type}:start`;
  const stopKey = `${type}:stop`;

  const busy = activeAction !== null;

  return (
    <div className="simulation-card">
      <div className="simulation-card-top">
        <div className="simulation-icon">
          {type === "building" ? (
            <Activity size={22} />
          ) : (
            <Droplets size={22} />
          )}
        </div>

        <span
          className={`simulation-status ${
            running ? "simulation-status-running" : "simulation-status-stopped"
          }`}
        >
          <span className="status-indicator" />
          {starting ? "Starting" : running ? "Running" : "Stopped"}
        </span>
      </div>

      <h3>{title}</h3>
      <p className="simulation-description">{description}</p>

      <div className="simulation-card-details">
        <span>Connected meters</span>
        <strong>{meterCount}</strong>
      </div>

      <div className="simulation-card-details">
        <span>Engine status</span>
        <strong>{running ? "Active" : "Inactive"}</strong>
      </div>

      <div className="simulation-actions">
        <button
          className="simulation-start-button"
          disabled={busy || running || starting}
          onClick={() => onControl(type, "start")}
        >
          <Play size={16} />
          {activeAction === startKey ? "Starting..." : "Start"}
        </button>

        <button
          className="simulation-stop-button"
          disabled={busy || (!running && !starting)}
          onClick={() => onControl(type, "stop")}
        >
          <Square size={15} />
          {activeAction === stopKey ? "Stopping..." : "Stop"}
        </button>
      </div>
    </div>
  );
}

export default function SimulationControl() {
  const {
    status,
    loading,
    refreshing,
    error,
    message,
    activeAction,
    refresh,
    controlSimulation,
  } = useSimulation();

  return (
    <>
      <PageHeader
        title="Simulation Control"
        description="Manage and monitor the simulated water meter engines."
      />

      <div className="simulation-toolbar">
        <div className="simulation-connection">
          <span
            className={`status-indicator ${
              error ? "status-indicator-error" : "status-indicator-connected"
            }`}
          />
          {error ? "Backend connection issue" : "Backend connection"}
        </div>

        <button
          className="refresh-button"
          onClick={refresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "spin" : ""}
          />
          Refresh status
        </button>
      </div>

      {error && (
        <div className="simulation-message simulation-message-error">
          {error}
        </div>
      )}

      {message && (
        <div className="simulation-message simulation-message-success">
          {message}
        </div>
      )}

      <div className="content-panel">
        <div className="section-heading">
          <h2>Simulation Services</h2>
          <span>Live backend status</span>
        </div>

        {loading && !status ? (
          <div className="dashboard-loading">
            <RefreshCw size={20} className="spin" />
            Loading simulation status...
          </div>
        ) : status ? (
          <div className="simulation-grid">
            <SimulationCard
              title="Building Meter Simulation"
              description="Generates simulated water consumption readings for university buildings."
              meterCount="40 building meters"
              type="building"
              running={status.building.running}
              starting={status.building.starting}
              activeAction={activeAction}
              onControl={controlSimulation}
            />

            <SimulationCard
              title="Tank Inlet Simulation"
              description="Generates simulated water inflow readings for the four secondary tanks."
              meterCount="4 inlet meters"
              type="inlet"
              running={status.inlet.running}
              starting={false}
              activeAction={activeAction}
              onControl={controlSimulation}
            />

            <div className="simulation-card simulation-card-disabled">
              <div className="simulation-card-top">
                <div className="simulation-icon">
                  <Droplets size={22} />
                </div>

                <span className="simulation-status simulation-status-coming">
                  Coming Soon
                </span>
              </div>

              <h3>Government Supply Simulation</h3>
              <p className="simulation-description">
                Simulates water supplied from the external source into MainTank 00.
              </p>

              <div className="simulation-card-details">
                <span>Connected meters</span>
                <strong>Not implemented</strong>
              </div>

              <div className="simulation-card-details">
                <span>Engine status</span>
                <strong>Unavailable</strong>
              </div>

              <div className="simulation-actions">
                <button className="simulation-disabled-button" disabled>
                  <Clock size={16} />
                  Coming Soon
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="dashboard-error">
            Unable to retrieve simulation status. Check that the backend is running.
          </div>
        )}
      </div>

      <div className="content-panel">
        <h2>Simulation Information</h2>

        <div className="simulation-info-list">
          <p>
            <strong>Building simulation:</strong> Generates consumption data for
            the 40 registered building meters.
          </p>

          <p>
            <strong>Inlet simulation:</strong> Generates inflow data for four
            secondary tank inlet meters.
          </p>

          <p>
            <strong>Data storage:</strong> Simulated readings are stored through
            the backend in Firebase Realtime Database.
          </p>

          <p>
            <strong>Environment:</strong> Local development and testing.
          </p>
        </div>
      </div>
    </>
  );
}
