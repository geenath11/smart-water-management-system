import meterRoutes from "./routes/meter.routes.js";
import express from "express";
import cors from "cors";
import "dotenv/config";
import meterReadingRoutes from "./routes/meterReading.routes.js";

import buildingRoutes from "./routes/building.routes.js";
import tankRoutes from "./routes/tank.routes.js";
import firebaseTestRoutes from "./routes/firebaseTest.routes.js";

import simulationRoutes from "./routes/simulation.routes.js";

<<<<<<< Updated upstream
=======
import pipeNetworkRoutes from "./routes/pipeNetwork.routes.js";

import pipeReadingRoutes from "./routes/pipeReading.routes.js";
import pipeMonitoringRoutes from "./routes/pipeMonitoring.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
>>>>>>> Stashed changes
const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
  })
);

app.use(express.json());

// Health check.
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart Water Backend is running",
    timestamp: new Date().toISOString()
  });
});

// Building API.
app.use("/api/buildings", buildingRoutes);

// Tank API.
app.use("/api/tanks", tankRoutes);
// Meter API.
app.use("/api/meters", meterRoutes);

app.use("/api/readings", meterReadingRoutes);

app.use("/api/simulations", simulationRoutes);

// Firebase test API.
app.use("/api/firebase", firebaseTestRoutes);
<<<<<<< Updated upstream

=======
// Pipe network API.
app.use("/api/network", pipeNetworkRoutes);

// Pipe meter readings API.
app.use("/api/pipe-readings", pipeReadingRoutes);

// Pipe water-loss monitoring API.
app.use("/api/pipe-monitoring", pipeMonitoringRoutes);

// Notification API.
app.use("/api/notifications", notificationRoutes);
>>>>>>> Stashed changes
export default app;
