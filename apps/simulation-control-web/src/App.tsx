
import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import SimulationControl from "./pages/SimulationControl";
import WaterSupplyControl from "./pages/WaterSupplyControl";
import PipeLeakageSimulation from "./pages/PipeLeakageSimulation";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/simulation" element={<SimulationControl />} />
          <Route path="/water-supply" element={<WaterSupplyControl />} />
          <Route path="/pipe-leakage" element={<PipeLeakageSimulation />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
