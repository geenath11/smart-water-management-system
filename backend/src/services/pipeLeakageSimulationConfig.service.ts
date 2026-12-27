import {
    getAllPipes,
    getPipeById,
    getPipeNetworkByPipeId,
    getPipeNetworkByTankId
} from "./pipeNetworkRegistry.service.js";

export type PipeLeakageScope =
    | "all_tanks"
    | "tank"
    | "pipe";

export interface PipeLeakageSimulationConfig {
    enabled: boolean;
    scope: PipeLeakageScope;
    tankId: string | null;
    pipeId: string | null;
    lossPercent: number;
}

// One active leakage scenario at a time.
// Configuration is held in memory and resets on backend restart.
let configuration: PipeLeakageSimulationConfig = {
    enabled: false,
    scope: "all_tanks",
    tankId: null,
    pipeId: null,
    lossPercent: 0
};

export function getPipeLeakageSimulationConfig():
    PipeLeakageSimulationConfig {
    return { ...configuration };
}

// Only monitored main and branch pipes are eligible.
export function getAvailableLeakagePipes() {
    return getAllPipes()
        .filter(pipe =>
            (pipe.pipeType === "main" ||
                pipe.pipeType === "branch") &&
            Boolean(pipe.startMeterId) &&
            Boolean(pipe.endMeterId)
        )
        .map(pipe => {
            const network = getPipeNetworkByPipeId(pipe.pipeId);

            return {
                pipeId: pipe.pipeId,
                tankId: network?.tankId ?? null,
                pipeType: pipe.pipeType,
                startMeterId: pipe.startMeterId,
                endMeterId: pipe.endMeterId
            };
        });
}

export function updatePipeLeakageSimulationConfig(
    input: unknown
): PipeLeakageSimulationConfig {
    if (
        typeof input !== "object" ||
        input === null ||
        Array.isArray(input)
    ) {
        throw new Error("A valid configuration object is required.");
    }

    const body = input as Record<string, unknown>;

    const { enabled, scope, lossPercent } = body;

    if (typeof enabled !== "boolean") {
        throw new Error("enabled must be a boolean.");
    }

    if (
        scope !== "all_tanks" &&
        scope !== "tank" &&
        scope !== "pipe"
    ) {
        throw new Error(
            "scope must be all_tanks, tank, or pipe."
        );
    }

    if (
        typeof lossPercent !== "number" ||
        !Number.isFinite(lossPercent) ||
        lossPercent < 0 ||
        lossPercent >= 100
    ) {
        throw new Error(
            "lossPercent must be between 0 and less than 100."
        );
    }

    let tankId: string | null = null;
    let pipeId: string | null = null;

    if (scope === "tank") {
        if (typeof body.tankId !== "string") {
            throw new Error(
                "A tankId is required for tank-level simulation."
            );
        }

        if (!getPipeNetworkByTankId(body.tankId)) {
            throw new Error(`Unknown tank ID: ${body.tankId}`);
        }

        tankId = body.tankId;
    }

    if (scope === "pipe") {
        if (typeof body.pipeId !== "string") {
            throw new Error(
                "A pipeId is required for individual pipe simulation."
            );
        }

        const pipe = getPipeById(body.pipeId);
        const network = getPipeNetworkByPipeId(body.pipeId);

        if (!pipe || !network) {
            throw new Error(`Unknown pipe ID: ${body.pipeId}`);
        }

        if (
            (pipe.pipeType !== "main" &&
                pipe.pipeType !== "branch") ||
            !pipe.startMeterId ||
            !pipe.endMeterId
        ) {
            throw new Error(
                "Only monitored main and branch pipes can be selected."
            );
        }

        pipeId = pipe.pipeId;
        tankId = network.tankId;
    }

    configuration = {
        enabled,
        scope,
        tankId,
        pipeId,
        lossPercent
    };

    return getPipeLeakageSimulationConfig();
}

export function disablePipeLeakageSimulation():
    PipeLeakageSimulationConfig {
    configuration = {
        ...configuration,
        enabled: false
    };

    return getPipeLeakageSimulationConfig();
}

// Returns the loss fraction applicable to a particular pipe.
export function getSimulatedPipeLossFraction(
    pipeId: string
): number {
    if (!configuration.enabled || configuration.lossPercent === 0) {
        return 0;
    }

    const network = getPipeNetworkByPipeId(pipeId);

    if (!network) {
        return 0;
    }

    let applies = false;

    switch (configuration.scope) {
        case "all_tanks":
            applies = true;
            break;

        case "tank":
            applies = network.tankId === configuration.tankId;
            break;

        case "pipe":
            applies = pipeId === configuration.pipeId;
            break;
    }

    return applies
        ? configuration.lossPercent / 100
        : 0;
}
