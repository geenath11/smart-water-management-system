
import "dotenv/config";
import app from "./app.js";
import { getAllBuildings } from "./services/buildingRegistry.service.js";
import {
  startInletMeterSimulation,
  stopInletMeterSimulation
} from "./services/inletMeterSimulationRunner.service.js";
import {
  startMeterSimulation,
  stopMeterSimulation
} from "./services/meterSimulation.service.js";

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, async () => {
  console.log(`Smart Water Backend running on port ${PORT}`);
  console.log(`Building registry loaded: ${getAllBuildings().length} buildings`);
  console.log("Firebase Admin SDK initialized");
  console.log("Firestore initialized");
  console.log("Realtime Database initialized");
  const inletSimulationEnabled =
  process.env.ENABLE_INLET_METER_SIMULATION === "true";

if (inletSimulationEnabled) {
  startInletMeterSimulation();
  console.log("Inlet meter simulation started.");
} else {
  console.log("Inlet meter simulation is disabled.");
}

  const simulationEnabled =
    process.env.ENABLE_METER_SIMULATION === "true";

  if (simulationEnabled) {
    try {
      await startMeterSimulation();
      console.log("Meter simulation started.");
    } catch (error) {
      console.error("Failed to start meter simulation:", error);
    }
  } else {
    console.log("Meter simulation is disabled.");
  }
});

// Gracefully stop the simulation when the backend shuts down.
async function shutdown() {
  console.log("Shutting down Smart Water Backend...");

  stopMeterSimulation();
  stopInletMeterSimulation();

  server.close(() => {
    console.log("Backend server stopped.");
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
