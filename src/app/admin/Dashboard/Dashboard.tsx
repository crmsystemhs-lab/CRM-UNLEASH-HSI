import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "../adminNavBar/adminNavBar";
import { DashboardStatCards } from "./AdminDashboardComponent/Dashboardstatcards";
import { DashboardDonutChart } from "./AdminDashboardComponent/Dashboarddonutchart";
import { DashboardCasesByDepartment } from "./AdminDashboardComponent/DashboardCaseByDepartment";
import { DashboardAgentsPerformance } from "./AdminDashboardComponent/Dashboardagentsperformance";
import { DashboardSLAAlerts } from "./AdminDashboardComponent/Dashboardslaalerts";
import { DashboardCaseTrends } from "./AdminDashboardComponent/Dashboardcasetrends";

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/dashboard",
  agents: "/agents",
  customer: "/customer",
  cases: "/cases",
  "sla-escalation": "/sla-escalation",
};

const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])),
  "/admin-profile": "admin-profile",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const activePage = ROUTE_TO_KEY[location.pathname] ?? "dashboard";

  const [stats, setStats] = useState({
    totalCases: 0, slaBreaches: 0, openCases: 0, resolvedThisWeek: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      const now = new Date();
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const [total, breaches, open, resolved] = await Promise.all([
        supabase.from("cases").select("case_id", { count: "exact", head: true }),
        supabase.from("cases").select("case_id", { count: "exact", head: true }).lt("SLA_due", now.toISOString()).neq("status", "Resolved"),
        supabase.from("cases").select("case_id", { count: "exact", head: true }).in("status", ["To Do", "In Progress", "New"]),
        supabase.from("cases").select("case_id", { count: "exact", head: true }).eq("status", "Resolved").gte("closed_at", weekStart.toISOString()),
      ]);
      setStats({
        totalCases: total.count ?? 0,
        slaBreaches: breaches.count ?? 0,
        openCases: open.count ?? 0,
        resolvedThisWeek: resolved.count ?? 0,
      });
    };
    fetchStats();
  }, []);

  return (
    <div
      className="min-h-screen bg-[#EEF2F7] dark:bg-[#18122B] text-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <Navbar
        activePage={activePage}
        onNavigate={(key) => { const r = NAV_ROUTES[key]; if (r) navigate(r); }}
        adminName="Admin"
        onProfileClick={() => navigate("/admin-profile")}
      />

      <div className="mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-gray-500 dark:text-[#9d8fc4] text-sm mt-0.5">Daily Activity</p>
        </div>

        {/* ROW 1 — Stat Cards + Donut + Cases by Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mb-4">
          <div className="sm:col-span-2 lg:col-span-3">
            <DashboardStatCards stats={stats} />
          </div>
          <div className="sm:col-span-2 lg:col-span-5">
            <DashboardDonutChart />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <DashboardCasesByDepartment />
          </div>
        </div>

        {/* ROW 2 — SLA Alerts + Case Trends */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mb-4">
          <div className="sm:col-span-1 lg:col-span-4">
            <DashboardSLAAlerts />
          </div>
          <div className="sm:col-span-1 lg:col-span-8">
            <DashboardCaseTrends />
          </div>
        </div>

        {/* ROW 3 — Agents Performance full width */}
        <p className="text-base sm:text-lg font-extrabold tracking-tight mb-3">Agents and Employee Performance</p>
        <div className="overflow-x-auto">
          <DashboardAgentsPerformance />
        </div>
      </div>
    </div>
  );
}