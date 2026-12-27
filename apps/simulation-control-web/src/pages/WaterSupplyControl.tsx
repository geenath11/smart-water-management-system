
import { useCallback, useEffect, useState } from "react";
import { Activity, Droplets, RefreshCw } from "lucide-react";

import PageHeader from "../components/PageHeader";

import { getLatestInletReadings } from "../services/meter.service";
import {
  getInletSupplyConfigs,
  updateInletSupplyMode,
} from "../services/supply.service";

import type { InletMeterReading } from "../types/meter.types";
import type {
  InletSimulationConfig,
  InletSupplyMode,
} from "../types/inletSimulation.types";

const TANK_IDS = [
  "TANK_01",
  "TANK_02",
  "TANK_03",
  "TANK_04",
];

const MODE_OPTIONS: {
  value: InletSupplyMode;
  label: string;
}[] = [
  { value: "normal", label: "Normal Supply" },
  { value: "reduced", label: "Reduced Supply" },
  { value: "interruption", label: "Supply Interruption" },
  { value: "refilling", label: "Refilling" },
];

export default function WaterSupplyControl() {
  const [configs, setConfigs] = useState<InletSimulationConfig[]>([]);
  const [readings, setReadings] = useState<
    Record<string, InletMeterReading>
  >({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingTank, setUpdatingTank] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadReadings = useCallback(async () => {
    try {
      const latestReadings = await getLatestInletReadings();

      const readingMap = Object.fromEntries(
        latestReadings.map((reading) => [
          reading.tankId,
          reading,
        ])
      );

      setReadings(readingMap);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to retrieve inlet meter readings."
      );
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [supplyConfigs, latestReadings] = await Promise.all([
        getInletSupplyConfigs(),
        getLatestInletReadings(),
      ]);

      setConfigs(supplyConfigs);

      const readingMap = Object.fromEntries(
        latestReadings.map((reading) => [
          reading.tankId,
          reading,
        ])
      );

      setReadings(readingMap);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load water supply information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();

    const intervalId = window.setInterval(() => {
      void loadReadings();
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [loadInitialData, loadReadings]);


const handleRefresh = async () => {
  setRefreshing(true);
  setError("");

  try {
    const [supplyConfigs, latestReadings] = await Promise.all([
      getInletSupplyConfigs(),
      getLatestInletReadings(),
    ]);

    setConfigs(supplyConfigs);

    const readingMap = Object.fromEntries(
      latestReadings.map((reading) => [
        reading.tankId,
        reading,
      ])
    );

    setReadings(readingMap);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Failed to refresh water supply information."
    );
  } finally {
    setRefreshing(false);
  }
};

  const handleModeChange = async (
    tankId: string,
    mode: InletSupplyMode
  ) => {
    setUpdatingTank(tankId);
    setError("");
    setSuccessMessage("");

    try {
      const updatedConfig = await updateInletSupplyMode(
        tankId,
        mode
      );

      setConfigs((previousConfigs) =>
        previousConfigs.map((config) =>
          config.tankId === tankId
            ? updatedConfig
            : config
        )
      );

      setSuccessMessage(
        `${tankId} supply mode updated to ${mode.replace("_", " ")}.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Failed to update ${tankId}.`
      );
    } finally {
      setUpdatingTank(null);
    }
  };

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Water Supply Control"
          description="Monitor and manage incoming water supply for each tank."
        />
        <div className="supply-loading">
          Loading water supply information...
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Water Supply Control"
        description="Monitor incoming water flow and independently configure supply conditions for each tank."
      />

      <div className="supply-toolbar">
        <div className="supply-refresh-info">
          <Activity size={17} />
          <span>Readings refresh every 5 seconds</span>
        </div>

        <button
          type="button"
          className="supply-refresh-button"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "supply-spinning" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="supply-message supply-message-error">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="supply-message supply-message-success">
          {successMessage}
        </div>
      )}

      <div className="supply-grid">
        {TANK_IDS.map((tankId) => {
          const config = configs.find(
            (item) => item.tankId === tankId
          );

          const reading = readings[tankId];
          const isUpdating = updatingTank === tankId;

          if (!config) {
            return (
              <div className="supply-card" key={tankId}>
                <h3>{tankId}</h3>
                <p className="supply-unavailable">
                  Supply configuration unavailable.
                </p>
              </div>
            );
          }

          return (
            <div className="supply-card" key={tankId}>
              <div className="supply-card-header">
                <div className="supply-card-title">
                  <Droplets size={21} />
                  <div>
                    <h3>{tankId.replace("_", " ")}</h3>
                    <span>Inlet meter: INLET_{tankId}</span>
                  </div>
                </div>

                <span
                  className={`supply-status ${
                    reading?.status === "online"
                      ? "supply-status-online"
                      : "supply-status-offline"
                  }`}
                >
                  {reading?.status ?? "No data"}
                </span>
              </div>

              <div className="supply-flow-section">
                <div>
                  <span className="supply-field-label">
                    Actual inlet flow
                  </span>
                  <strong className="supply-flow-value">
                    {reading
                      ? reading.flowRate.toFixed(2)
                      : "--"}
                    <small> L/min</small>
                  </strong>
                </div>

                <div className="supply-target">
                  <span className="supply-field-label">
                    Target flow
                  </span>
                  <strong>
                    {reading
                      ? reading.targetFlowRate.toFixed(2)
                      : "--"}{" "}
                    L/min
                  </strong>
                </div>
              </div>

              <div className="supply-reading-details">
                <div>
                  <span>Total inlet consumption</span>
                  <strong>
                    {reading
                      ? `${reading.totalConsumption.toLocaleString(
                          undefined,
                          { maximumFractionDigits: 2 }
                        )} L`
                      : "--"}
                  </strong>
                </div>

                <div>
                  <span>Configured flow range</span>
                  <strong>
                    {config.minFlowRate}–{config.maxFlowRate} L/min
                  </strong>
                </div>
              </div>

              <div className="supply-control">
                <label htmlFor={`mode-${tankId}`}>
                  Supply mode
                </label>

                <select
                  id={`mode-${tankId}`}
                  value={config.mode}
                  disabled={isUpdating}
                  onChange={(event) =>
                    void handleModeChange(
                      tankId,
                      event.target.value as InletSupplyMode
                    )
                  }
                >
                  {MODE_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>

                {isUpdating && (
                  <span className="supply-updating">
                    Updating supply mode...
                  </span>
                )}
              </div>

              <div className="supply-card-footer">
                <span>
                  {reading?.dataSource === "simulated"
                    ? "Simulated reading"
                    : "Reading source unavailable"}
                </span>

                <span>
                  {reading
                    ? `Updated ${new Date(
                        reading.updatedAtMs
                      ).toLocaleTimeString()}`
                    : "Waiting for reading"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
