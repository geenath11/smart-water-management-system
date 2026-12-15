
export type UserRole =
  | "admin"
  | "management"
  | "maintenance"
  | "supervisor";

export interface NavigationItem {
  title: string;
  path: string;
  icon: string;
}

export const navigationConfig: Record<UserRole, NavigationItem[]> = {
  admin: [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: "LayoutDashboard",
    },
    {
      title: "User Management",
      path: "/admin/users",
      icon: "Users",
    },
    {
      title: "Building Management",
      path: "/admin/buildings",
      icon: "Building2",
    },
    {
      title: "Meter Management",
      path: "/admin/meters",
      icon: "Gauge",
    },
  ],

  management: [
    {
      title: "Executive Overview",
      path: "/management/executive-overview",
      icon: "LayoutDashboard",
    },
    {
      title: "Consumption Analytics",
      path: "/management/consumption-analytics",
      icon: "ChartNoAxesCombined",
    },
    {
      title: "AI Demand Forecast",
      path: "/management/ai-demand-forecast",
      icon: "FileText",
    },
    {
      title: "Water Allocation",
      path: "/management/water-allocation",
      icon: "Droplets",
    },
    {
      title: "Events & Occupancy",
      path: "/management/events-occupancy",
      icon: "CalendarDays",
    },
    {
      title: "Reports",
      path: "/management/reports",
      icon: "FileText",
    },
  ],

  maintenance: [
    {
      title: "Dashboard",
      path: "/maintenance/dashboard",
      icon: "LayoutDashboard",
    },
    {
      title: "Alerts",
      path: "/maintenance/alerts",
      icon: "Bell",
    },
  ],

  supervisor: [
    {
      title: "Dashboard",
      path: "/supervisor/dashboard",
      icon: "LayoutDashboard",
    },
    {
      title: "Building Reports",
      path: "/supervisor/building-reports",
      icon: "FileBarChart",
    },
  ],
};
