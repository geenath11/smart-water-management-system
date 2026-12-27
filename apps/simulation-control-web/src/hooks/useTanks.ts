import { useCallback, useEffect, useState } from "react";
import { getTanksWithLevels } from "../services/tank.service";
import type { TankWithLevel } from "../types/tank.types";

const REFRESH_INTERVAL = 5000;

export function useTanks() {
  const [tanks, setTanks] = useState<TankWithLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);

    try {
      const result = await getTanksWithLevels();

      setTanks(result);
      setError(null);
      setLastRefresh(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const loadData = async () => {
      if (!active) return;

      await refresh();

      if (active) {
        timeoutId = setTimeout(loadData, REFRESH_INTERVAL);
      }
    };

    loadData();

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [refresh]);

  return {
    tanks,
    loading,
    refreshing,
    error,
    lastRefresh,
    refresh,
  };
}