import { useEffect, useMemo, useState } from "react";
import {
    AlertTriangle,
    Droplets,
    RefreshCw,
    Save,
    Power,
} from "lucide-react";

import PageHeader from "../components/PageHeader";

import {
    disablePipeLeakageSimulation,
    getPipeLeakageConfig,
    updatePipeLeakageConfig,
} from "../services/pipeLeakageSimulation.service";

import type {
    AvailableLeakagePipe,
    PipeLeakageSimulationConfig,
    PipeLeakageScope,
} from "../types/pipeLeakageSimulation.types";

const DEFAULT_CONFIG: PipeLeakageSimulationConfig = {
    enabled: false,
    scope: "all_tanks",
    tankId: null,
    pipeId: null,
    lossPercent: 0,
};

export default function PipeLeakageSimulation() {
    const [config, setConfig] =
        useState<PipeLeakageSimulationConfig>(DEFAULT_CONFIG);
    const [lossPercentInput, setLossPercentInput] = useState("0");

    const [pipes, setPipes] = useState<AvailableLeakagePipe[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const tanks = useMemo(
        () => [...new Set(pipes.map((pipe) => pipe.tankId))].sort(),
        [pipes]
    );

    const filteredPipes = useMemo(
        () =>
            config.tankId
                ? pipes.filter((pipe) => pipe.tankId === config.tankId)
                : pipes,
        [pipes, config.tankId]
    );

    async function loadConfiguration(showRefresh = false) {
        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const data = await getPipeLeakageConfig();
            setConfig(data.configuration);
            setLossPercentInput(String(data.configuration.lossPercent));
            setPipes(data.availablePipes);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load pipe leakage configuration."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    useEffect(() => {
        void loadConfiguration();
    }, []);

    function updateField<K extends keyof PipeLeakageSimulationConfig>(
        field: K,
        value: PipeLeakageSimulationConfig[K]
    ) {
        setConfig((current) => ({
            ...current,
            [field]: value,
        }));
    }

    function handleScopeChange(scope: PipeLeakageScope) {
        setConfig((current) => ({
            ...current,
            scope,
            tankId: scope === "tank" || scope === "pipe"
                ? current.tankId ?? tanks[0] ?? null
                : null,
            pipeId: scope === "pipe" ? current.pipeId : null,
        }));
    }

    async function handleSave() {
        try {
            setSaving(true);
            setError("");
            setMessage("");

            const payload: PipeLeakageSimulationConfig = {
                ...config,
                enabled: true,
                tankId:
                    config.scope === "all_tanks" ? null : config.tankId,
                pipeId:
                    config.scope === "pipe" ? config.pipeId : null,
            };

            const updated = await updatePipeLeakageConfig(payload);

            setConfig(updated);
            setLossPercentInput(String(updated.lossPercent));
            setMessage("Pipe leakage simulation enabled and configuration saved.");

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save pipe leakage configuration."
            );
        } finally {
            setSaving(false);
        }
    }

    async function handleDisable() {
        try {
            setSaving(true);
            setError("");
            setMessage("");

            const updated = await disablePipeLeakageSimulation();
            setConfig(updated);
            setLossPercentInput(String(updated.lossPercent));
            setMessage("Pipe leakage simulation has been disabled.");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to disable pipe leakage simulation."
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <PageHeader
                title="Pipe Leakage Simulation"
                description="Configure artificial water loss on monitored pipes to test the pipe monitoring system."
            />

            <div className="simulation-toolbar">
                <div className="simulation-connection">
                    <span
                        className={`status-indicator ${config.enabled
                            ? "status-indicator-connected"
                            : ""
                            }`}
                    />
                    Leakage simulation: {config.enabled ? "Enabled" : "Disabled"}
                </div>

                <button
                    className="refresh-button"
                    onClick={() => void loadConfiguration(true)}
                    disabled={refreshing || saving}
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "spin" : ""}
                    />
                    Refresh configuration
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

            {loading ? (
                <div className="dashboard-loading">
                    <RefreshCw size={20} className="spin" />
                    Loading pipe leakage configuration...
                </div>
            ) : (
                <>
                    <div className="content-panel">
                        <div className="section-heading">
                            <h2>Leakage Configuration</h2>
                            <span>{pipes.length} monitored pipes available</span>
                        </div>

                        <div className="leakage-warning">
                            <AlertTriangle size={19} />
                            <p>
                                This feature injects artificial water loss into simulated
                                pipe readings. It is intended for testing, not for confirming
                                a real physical leak.
                            </p>
                        </div>

                        <div className="leakage-form">
                            <div className="leakage-field">
                                <label htmlFor="leakage-scope">Simulation scope</label>
                                <select
                                    id="leakage-scope"
                                    value={config.scope}
                                    onChange={(event) =>
                                        handleScopeChange(event.target.value as PipeLeakageScope)
                                    }
                                    disabled={saving}
                                >
                                    <option value="all_tanks">All tanks</option>
                                    <option value="tank">One tank</option>
                                    <option value="pipe">One pipe</option>
                                </select>
                            </div>

                            {(config.scope === "tank" || config.scope === "pipe") && (
                                <div className="leakage-field">
                                    <label htmlFor="leakage-tank">Select tank</label>
                                    <select
                                        id="leakage-tank"
                                        value={config.tankId ?? ""}
                                        onChange={(event) => {
                                            const tankId = event.target.value;

                                            setConfig((current) => ({
                                                ...current,
                                                tankId,
                                                pipeId:
                                                    current.scope === "pipe" ? null : current.pipeId,
                                            }));
                                        }}
                                        disabled={saving}
                                    >
                                        {tanks.map((tankId) => (
                                            <option key={tankId} value={tankId}>
                                                {tankId.replace("_", " ")}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {config.scope === "pipe" && (
                                <div className="leakage-field">
                                    <label htmlFor="leakage-pipe">Select monitored pipe</label>
                                    <select
                                        id="leakage-pipe"
                                        value={config.pipeId ?? ""}
                                        onChange={(event) =>
                                            updateField("pipeId", event.target.value || null)
                                        }
                                        disabled={saving}
                                    >
                                        <option value="">Select a pipe</option>
                                        {filteredPipes.map((pipe) => (
                                            <option key={pipe.pipeId} value={pipe.pipeId}>
                                                {pipe.pipeId} ({pipe.pipeType})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="leakage-field">
                                <label htmlFor="leakage-percent">
                                    Simulated water loss (%)
                                </label>

                                <div className="leakage-percent-input">
                                    <input
                                        id="leakage-percent"
                                        type="number"
                                        min="0"
                                        max="99"
                                        step="1"
                                        value={lossPercentInput}
                                        onChange={(event) => {
                                            const value = event.target.value;

                                            setLossPercentInput(value);

                                            if (value !== "") {
                                                updateField("lossPercent", Number(value));
                                            }
                                        }}
                                        disabled={saving}
                                    />
                                    <span>%</span>
                                </div>

                                <small>
                                    Enter a value greater than 0 and less than 100.
                                </small>
                            </div>
                        </div>

                        <div className="leakage-actions">
                            <button
                                className="leakage-save-button"
                                onClick={() => void handleSave()}
                                disabled={
                                    saving ||
                                    (config.scope === "tank" && !config.tankId) ||
                                    (config.scope === "pipe" && !config.pipeId) ||
                                    !Number.isFinite(config.lossPercent) ||
                                    config.lossPercent < 0 ||
                                    config.lossPercent >= 100 ||
                                    lossPercentInput.trim() === ""
                                }
                            >
                                <Save size={16} />
                                {saving ? "Saving..." : "Save and enable"}
                            </button>

                            <button
                                className="leakage-disable-button"
                                onClick={() => void handleDisable()}
                                disabled={saving || !config.enabled}
                            >
                                <Power size={16} />
                                Disable simulation
                            </button>
                        </div>
                    </div>

                    <div className="content-panel">
                        <div className="section-heading">
                            <h2>Current Configuration</h2>
                            <Droplets size={20} color="#1684c5" />
                        </div>

                        <div className="leakage-summary">
                            <div>
                                <span>Status</span>
                                <strong>{config.enabled ? "Enabled" : "Disabled"}</strong>
                            </div>

                            <div>
                                <span>Scope</span>
                                <strong>
                                    {config.scope === "all_tanks"
                                        ? "All tanks"
                                        : config.scope === "tank"
                                            ? "Single tank"
                                            : "Single pipe"}
                                </strong>
                            </div>

                            <div>
                                <span>Target tank</span>
                                <strong>{config.tankId ?? "All tanks"}</strong>
                            </div>

                            <div>
                                <span>Target pipe</span>
                                <strong>{config.pipeId ?? "All applicable pipes"}</strong>
                            </div>

                            <div>
                                <span>Loss percentage</span>
                                <strong>{config.lossPercent}%</strong>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}