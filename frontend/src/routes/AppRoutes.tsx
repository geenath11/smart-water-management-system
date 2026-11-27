import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";

import DashboardPage from "../pages/DashboardPage";
import CampusMapPage from "../pages/CampusMapPage";
import WaterUsagePage from "../pages/WaterUsagePage";
import AnalyticsPage from "../pages/AnalyticsPage";
import AlertsPage from "../pages/AlertsPage";
import BuildingsPage from "../pages/BuildingsPage";
import ReportsPage from "../pages/ReportsPage";
import SettingsPage from "../pages/SettingsPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/campus-map" element={<CampusMapPage />} />
          <Route path="/water-usage" element={<WaterUsagePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/buildings" element={<BuildingsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}