
import { useCallback, useEffect, useState } from "react";

import {
  getSimulationStatus,
  startSimulation,
  stopSimulation,
} from "../services/simulation.service";

import type {
  SimulationStatus,
  SimulationType,
  SimulationAction,
} from "../types/simulation.types";

export default function useSimulation() {
  const [status, setStatus] = useState<SimulationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const refreshStatus = useCallback(async () => {
    try {
      const result = await getSimulationStatus();

      setStatus(result);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load simulation status."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refreshStatus();

    const interval = window.setInterval(() => {
      void refreshStatus();
    }, 3000);

    return () => window.clearInterval(interval);
  }, [refreshStatus]);

  const controlSimulation = async (
    type: SimulationType,
    action: SimulationAction
  ) => {
    const actionKey = `${type}:${action}`;

    setActiveAction(actionKey);
    setError(null);
    setMessage(null);

    try {
      if (action === "start") {
        await startSimulation(type);
      } else {
        await stopSimulation(type);
      }

      setMessage(
        `${type === "building" ? "Building meter" : "Tank inlet"} simulation ${
          action === "start" ? "started" : "stopped"
        } successfully.`
      );

      await refreshStatus();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Simulation command failed."
      );
    } finally {
      setActiveAction(null);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await refreshStatus();
  };

  return {
    status,
    loading,
    refreshing,
    error,
    message,
    activeAction,
    refresh,
    controlSimulation,
  };
}
