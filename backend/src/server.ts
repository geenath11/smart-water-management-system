
import "dotenv/config";
import app from "./app.js";
<<<<<<< Updated upstream
import { getAllBuildings } from "./services/buildingRegistry.service.js";
=======

import { getAllBuildings } from "./services/buildingRegistry.service.js";

>>>>>>> Stashed changes
import {
  startInletMeterSimulation,
  stopInletMeterSimulation
} from "./services/inletMeterSimulationRunner.service.js";
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
import {
  startMeterSimulation,
  stopMeterSimulation
} from "./services/meterSimulation.service.js";

<<<<<<< Updated upstream
=======
import {
  startPipeMonitoring,
  stopPipeMonitoring
} from "./services/pipeMonitoringRunner.service.js";

>>>>>>> Stashed changes
const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, async () => {
  console.log(`Smart Water Backend running on port ${PORT}`);
  console.log(`Building registry loaded: ${getAllBuildings().length} buildings`);
  console.log("Firebase Admin SDK initialized");
  console.log("Firestore initialized");
  console.log("Realtime Database initialized");
<<<<<<< Updated upstream
  const inletSimulationEnabled =
  process.env.ENABLE_INLET_METER_SIMULATION === "true";

if (inletSimulationEnabled) {
  startInletMeterSimulation();
  console.log("Inlet meter simulation started.");
} else {
  console.log("Inlet meter simulation is disabled.");
}
=======

  const inletSimulationEnabled =
    process.env.ENABLE_INLET_METER_SIMULATION === "true";

  if (inletSimulationEnabled) {
    startInletMeterSimulation();
    console.log("Inlet meter simulation started.");
  } else {
    console.log("Inlet meter simulation is disabled.");
  }
>>>>>>> Stashed changes

  const simulationEnabled =
    process.env.ENABLE_METER_SIMULATION === "true";

  if (simulationEnabled) {
    try {
      await startMeterSimulation();
<<<<<<< Updated upstream
      console.log("Meter simulation started.");
=======
      console.log("Building and demand-based pipe simulation started.");
>>>>>>> Stashed changes
    } catch (error) {
      console.error("Failed to start meter simulation:", error);
    }
  } else {
    console.log("Meter simulation is disabled.");
  }
<<<<<<< Updated upstream
=======

  // Pipe monitoring evaluates the latest available readings independently.
  startPipeMonitoring();
>>>>>>> Stashed changes
});

// Gracefully stop the simulation when the backend shuts down.
async function shutdown() {
  console.log("Shutting down Smart Water Backend...");

  stopMeterSimulation();
  stopInletMeterSimulation();
<<<<<<< Updated upstream
=======
  stopPipeMonitoring();
>>>>>>> Stashed changes

  server.close(() => {
    console.log("Backend server stopped.");
    process.exit(0);
  });
}
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
