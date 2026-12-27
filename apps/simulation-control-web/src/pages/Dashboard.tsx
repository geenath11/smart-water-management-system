
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Droplets,
  GitBranch,
  Gauge,
  RefreshCw,
  Server,
  Waves,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";

import useSimulation from "../hooks/useSimulation";
import { useTanks } from "../hooks/useTanks";
import { getPipeLeakageConfig } from "../services/pipeLeakageSimulation.service";

import type {
  PipeLeakageConfigResponse,
} from "../types/pipeLeakageSimulation.types";
import type { TankStatus } from "../types/tank.types";

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }

  return value.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
}

function getTankStatusLabel(status: TankStatus): string {
  return status.replace("_", " ").toUpperCase();
}

function getLeakageScopeLabel(
  config: PipeLeakageConfigResponse["configuration"],
  availablePipes: PipeLeakageConfigResponse["availablePipes"]
): string {
  if (config.scope === "all_tanks") return "All monitored tanks";

  if (config.scope === "tank") {
    return config.tankId ?? "Tank not selected";
  }

  const pipe = availablePipes.find(
    (item) => item.pipeId === config.pipeId
  );

  return pipe
    ? `${pipe.pipeId} (${pipe.tankId})`
    : config.pipeId ?? "Pipe not selected";
}

function StatusIndicator({
  active,
  activeLabel,
  inactiveLabel,
}: {
  active: boolean;
  activeLabel: string;
  inactiveLabel: string;
}) {
  return (
    <span className={`overview-status ${active ? "is-active" : "is-inactive"}`}>
      <span className="overview-status-dot" />
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}

export default function Dashboard() {
  const {
    tanks,
    loading: tanksLoading,
    refreshing: tanksRefreshing,
    error: tanksError,
    lastRefresh,
    refresh: refreshTanks,
  } = useTanks();

  const {
    status: simulationStatus,
    loading: simulationLoading,
    error: simulationError,
    refresh: refreshSimulation,
  } = useSimulation();

  const [leakageData, setLeakageData] =
    useState<PipeLeakageConfigResponse | null>(null);
  const [leakageLoading, setLeakageLoading] = useState(true);
  const [leakageError, setLeakageError] = useState<string | null>(null);
  const [leakageLastRefresh, setLeakageLastRefresh] =
    useState<Date | null>(null);

  const [manualRefreshing, setManualRefreshing] = useState(false);

  const refreshLeakage = useCallback(async () => {
    try {
      const result = await getPipeLeakageConfig();

      setLeakageData(result);
      setLeakageError(null);
      setLeakageLastRefresh(new Date());
    } catch (err) {
      setLeakageError(
        err instanceof Error
          ? err.message
          : "Unable to load pipe leakage configuration."
      );
    } finally {
      setLeakageLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshLeakage();

    const interval = window.setInterval(() => {
      void refreshLeakage();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [refreshLeakage]);

  const handleRefresh = async () => {
    setManualRefreshing(true);

    try {
      await Promise.all([
        refreshTanks(),
        refreshSimulation(),
        refreshLeakage(),
      ]);
    } finally {
      setManualRefreshing(false);
    }
  };

  const totalMeters = tanks.reduce(
    (sum, tank) => sum + tank.totalMeterCount,
    0
  );

  const onlineMeters = tanks.reduce(
    (sum, tank) => sum + tank.onlineMeterCount,
    0
  );

  const totalDemand = tanks.reduce(
    (sum, tank) => sum + tank.totalDemandLitresPerMinute,
    0
  );

  const simulatedMeters = tanks.reduce(
    (sum, tank) => sum + tank.simulatedMeterCount,
    0
  );

  const buildingRunning = simulationStatus?.building.running ?? false;
  const inletRunning = simulationStatus?.inlet.running ?? false;

  const leakageEnabled =
    leakageData?.configuration.enabled ?? false;

  const hasConnectionError =
    Boolean(tanksError || simulationError || leakageError);

  const allServicesLoaded =
    !tanksLoading && !simulationLoading && !leakageLoading;

  const connectionLabel = !allServicesLoaded
    ? "Checking services"
    : hasConnectionError
      ? "Partial connection"
      : "Connected";

  const connectionClass = !allServicesLoaded
    ? "connection-checking"
    : hasConnectionError
      ? "connection-warning"
      : "connection-connected";

  const lastUpdated = [
    lastRefresh,
    leakageLastRefresh,
  ]
    .filter((date): date is Date => date !== null)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  if (tanksLoading && simulationLoading && leakageLoading) {
    return (
      <div className="dashboard-loading">
        <RefreshCw size={24} className="spin" />
        <p>Loading simulation overview...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            AQUA ATLAS / SIMULATION CENTRE
          </span>
          <h1>Simulation Overview</h1>
          <p>
            Monitor simulation engines, test configurations and
            estimated water conditions across the network.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={handleRefresh}
          disabled={manualRefreshing || tanksRefreshing}
        >
          <RefreshCw
            size={16}
            className={manualRefreshing || tanksRefreshing ? "spin" : ""}
          />
          Refresh overview
        </button>
      </div>

      <section className="dashboard-connection">
        <div className="connection-main">
          <div className={`connection-icon ${connectionClass}`}>
            <Server size={20} />
          </div>

          <div>
            <strong>Backend services</strong>
            <p>
              {hasConnectionError
                ? "One or more monitoring services could not be reached."
                : "Simulation Control Centre API connectivity"}
            </p>
          </div>
        </div>

        <div className={`connection-label ${connectionClass}`}>
          <span />
          {connectionLabel}
        </div>
      </section>

      {(tanksError || simulationError || leakageError) && (
        <section className="dashboard-error">
          <div className="dashboard-error-title">
            <AlertCircle size={18} />
            <strong>Some dashboard data is unavailable</strong>
          </div>

          {tanksError && <p>Tank monitoring: {tanksError}</p>}
          {simulationError && <p>Simulation engines: {simulationError}</p>}
          {leakageError && <p>Pipe leakage configuration: {leakageError}</p>}

          <p>
            Check that the Express backend is running and the relevant
            API endpoints are responding.
          </p>
        </section>
      )}

      <div className="dashboard-section-title">
        <div>
          <h2>Simulation activity</h2>
          <p>Current state of the simulation engines and test configuration.</p>
        </div>
        <span className="dashboard-section-tag">LIVE STATUS</span>
      </div>

      <section className="simulation-overview-grid">
        <article className="overview-card">
          <div className="overview-card-top">
            <div className="overview-icon icon-blue">
              <Activity size={21} />
            </div>
            {simulationStatus ? (
              <StatusIndicator
                active={buildingRunning}
                activeLabel="Running"
                inactiveLabel="Stopped"
              />
            ) : (
              <span className="overview-status is-checking">
                Status unavailable
              </span>
            )}
          </div>

          <h3>Building meter simulation</h3>
          <p>
            Generates simulated consumption readings for registered
            building meters.
          </p>

          <div className="overview-card-footer">
            <span>Registered meters</span>
            <strong>{formatNumber(totalMeters)}</strong>
          </div>

          <Link to="/simulation" className="overview-link">
            Manage simulation <span>→</span>
          </Link>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <div className="overview-icon icon-cyan">
              <Droplets size={21} />
            </div>
            {simulationStatus ? (
              <StatusIndicator
                active={inletRunning}
                activeLabel="Running"
                inactiveLabel="Stopped"
              />
            ) : (
              <span className="overview-status is-checking">
                Status unavailable
              </span>
            )}
          </div>

          <h3>Tank inlet simulation</h3>
          <p>
            Generates simulated water supply readings for the four
            secondary tank inlets.
          </p>

          <div className="overview-card-footer">
            <span>Registered inlet meters</span>
            <strong>4</strong>
          </div>

          <Link to="/simulation" className="overview-link">
            Manage simulation <span>→</span>
          </Link>
        </article>

        <article className="overview-card">
          <div className="overview-card-top">
            <div className="overview-icon icon-orange">
              <GitBranch size={21} />
            </div>
            {leakageLoading ? (
              <span className="overview-status is-checking">
                Checking
              </span>
            ) : (
              <StatusIndicator
                active={leakageEnabled}
                activeLabel="Enabled"
                inactiveLabel="Disabled"
              />
            )}
          </div>

          <h3>Pipe leakage simulation</h3>
          <p>
            Artificially injects a configured water-loss percentage
            into monitored pipe readings.
          </p>

          <div className="overview-card-footer">
            <span>Configured loss</span>
            <strong>
              {leakageData
                ? `${formatNumber(leakageData.configuration.lossPercent)}%`
                : "—"}
            </strong>
          </div>

          {leakageData && (
            <div className="overview-card-detail">
              Scope:{" "}
              {getLeakageScopeLabel(
                leakageData.configuration,
                leakageData.availablePipes
              )}
            </div>
          )}

          <Link to="/pipe-leakage" className="overview-link">
            Manage leakage tests <span>→</span>
          </Link>
        </article>
      </section>

      <div className="dashboard-section-title">
        <div>
          <h2>Network summary</h2>
          <p>Current monitoring information from registered tanks and meters.</p>
        </div>
      </div>

      <section className="dashboard-metrics-grid">
        <article className="dashboard-metric">
          <div className="dashboard-metric-icon">
            <Droplets size={19} />
          </div>
          <div>
            <span>Secondary tanks</span>
            <strong>{formatNumber(tanks.length)}</strong>
            <small>Registered monitoring tanks</small>
          </div>
        </article>

        <article className="dashboard-metric">
          <div className="dashboard-metric-icon">
            <Gauge size={19} />
          </div>
          <div>
            <span>Online building meters</span>
            <strong>
              {formatNumber(onlineMeters)}
              <small className="metric-total"> / {formatNumber(totalMeters)}</small>
            </strong>
            <small>Currently reporting as online</small>
          </div>
        </article>

        <article className="dashboard-metric">
          <div className="dashboard-metric-icon">
            <Waves size={19} />
          </div>
          <div>
            <span>Current water demand</span>
            <strong>{formatNumber(totalDemand)}</strong>
            <small>Litres per minute (L/min)</small>
          </div>
        </article>

        <article className="dashboard-metric">
          <div className="dashboard-metric-icon">
            <Activity size={19} />
          </div>
          <div>
            <span>Simulated building meters</span>
            <strong>{formatNumber(simulatedMeters)}</strong>
            <small>Meter data source classification</small>
          </div>
        </article>
      </section>

      <section className="content-panel dashboard-tank-panel">
        <div className="section-heading dashboard-tank-heading">
          <div>
            <h2>Tank monitoring</h2>
            <span>
              Estimated water balance for each secondary tank.
            </span>
          </div>

          <Link to="/water-supply" className="panel-action-link">
            View supply conditions <span>→</span>
          </Link>
        </div>

        {tanks.length === 0 ? (
          <div className="dashboard-empty">
            <Droplets size={25} />
            <strong>No tank monitoring data</strong>
            <p>
              The backend has not returned any registered tank records.
            </p>
          </div>
        ) : (
          <div className="dashboard-tank-grid">
            {tanks.map((tank) => {
              const percentage =
                tank.level?.estimatedLevelPercentage ?? null;

              const safePercentage =
                percentage === null
                  ? 0
                  : Math.min(100, Math.max(0, percentage));

              const status = tank.level?.status ?? "unknown";

              return (
                <article className="dashboard-tank-card" key={tank.tankId}>
                  <div className="dashboard-tank-card-header">
                    <div className="dashboard-tank-icon">
                      <Droplets size={19} />
                    </div>
                    <span className={`tank-status-pill status-${status}`}>
                      {getTankStatusLabel(status)}
                    </span>
                  </div>

                  <h3>{tank.tankId}</h3>
                  <span className="tank-estimate-label">
                    Estimated water level
                  </span>

                  <div className="dashboard-tank-level">
                    {percentage === null
                      ? "—"
                      : `${formatNumber(percentage)}%`}
                  </div>

                  <div className="dashboard-tank-progress">
                    <div
                      className={`dashboard-tank-progress-fill status-fill-${status}`}
                      style={{ width: `${safePercentage}%` }}
                    />
                  </div>

                  <div className="dashboard-tank-details">
                    <div>
                      <span>Remaining volume</span>
                      <strong>
                        {formatNumber(
                          tank.level?.estimatedRemainingLitres
                        )} L
                      </strong>
                    </div>

                    <div>
                      <span>Tank capacity</span>
                      <strong>
                        {formatNumber(tank.level?.capacityLitres)} L
                      </strong>
                    </div>

                    <div>
                      <span>Water demand</span>
                      <strong>
                        {formatNumber(tank.totalDemandLitresPerMinute)} L/min
                      </strong>
                    </div>

                    <div>
                      <span>Online meters</span>
                      <strong>
                        {tank.onlineMeterCount}/{tank.totalMeterCount}
                      </strong>
                    </div>
                  </div>

                  {tank.levelError && (
                    <p className="dashboard-tank-error">
                      {tank.levelError}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="dashboard-estimation-note">
          <AlertCircle size={17} />
          <p>
            <strong>Estimation notice:</strong> Tank levels are calculated
            using cumulative inlet and building meter readings
            (water-balance estimation). They are not direct measurements
            from physical tank-level sensors.
          </p>
        </div>
      </section>

      <footer className="dashboard-footer">
        <div>
          <Clock3 size={15} />
          <span>
            Last tank data update:{" "}
            {lastRefresh
              ? lastRefresh.toLocaleTimeString()
              : "Not available"}
          </span>
        </div>

        <div>
          <CheckCircle2 size={15} />
          <span>
            {lastUpdated
              ? `Latest dashboard data: ${lastUpdated.toLocaleTimeString()}`
              : "Dashboard data not yet refreshed"}
          </span>
        </div>
      </footer>
    </div>
  );
}
