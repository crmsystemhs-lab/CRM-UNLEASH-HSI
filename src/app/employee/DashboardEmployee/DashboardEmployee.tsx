import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { EmployeeStatCards } from "./DashboardEmployeeComponents/Employeestatcards";
import { EmployeeDepartmentBreakdown } from "./DashboardEmployeeComponents/Employeedepartmentbreakdown";
import { EmployeeActiveSubcases } from "./DashboardEmployeeComponents/Employeeactivesubcases";
import { EmployeeSubcasesChart } from "./DashboardEmployeeComponents/Employeesubcaseschart";
import { useEmployee } from "../EmployeeContext/EmployeeContext";
import { supabase } from "@/lib/supabaseClient";
import EmployeeNavbar from "../employeeNavBar/employeeNavBar";

 
 
const NAV_ROUTES: Record<string, string> = {
  dashboard: "/employee/dashboard",
  "my-subcases": "/employee/my-subcases",
  "department-subcases": "/employee/department-subcases",
};
 
const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])),
  "/employee/employee-profile": "employee-profile",
};
 
const DEPT_COLORS = [
  "#1F427A", "#579B7A", "#f59e0b", "#8fa6a0",
  "#7c3aed", "#ec4899", "#06b6d4", "#84cc16",
];
 
function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
 
const DEFAULT_STATS = {
  subcastodayCount: 0,
  totalSubcases: 0,
  departmentCount: 0,
  thisWeekCount: 0,
};
 
export default function DashboardEmployee() {
  const navigate = useNavigate();
  const location = useLocation();
  const { employee } = useEmployee();
 
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [deptData, setDeptData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [activeSubcases, setActiveSubcases] = useState<any[]>([]);
  const [chartData, setChartData] = useState<{ week: string; subcases: number }[]>([]);
 
  const activePage = ROUTE_TO_KEY[location?.pathname || ""] ?? "dashboard";
  const handleNavigate = (key: string) => { const r = NAV_ROUTES[key]; if (r) navigate(r); };
  const handleProfileClick = () => navigate("/employee/employee-profile");
 
  useEffect(() => {
    if (!employee || !employee.subcase_emp_id) return;
 
    const fetchStats = async () => {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);
 
      const { data: allSubcases } = await supabase
        .from("subcases")
        .select("subcase_id, created_at, case_id, subject, department, status")
        .eq("assigned_to", employee.subcase_emp_id);
 
      const subcases = allSubcases || [];
 
      const subcastodayCount = subcases.filter((s) => new Date(s.created_at) >= todayStart).length;
      const thisWeekCount = subcases.filter((s) => new Date(s.created_at) >= weekStart).length;
      const totalSubcases = subcases.length;
 
      const deptMap: Record<string, number> = {};
      subcases.forEach((s) => {
        if (s.department) deptMap[s.department] = (deptMap[s.department] || 0) + 1;
      });
      setDeptData(Object.entries(deptMap).map(([name, value], i) => ({
        name, value, color: DEPT_COLORS[i % DEPT_COLORS.length],
      })));
 
      setStats({ subcastodayCount, totalSubcases, departmentCount: Object.keys(deptMap).length, thisWeekCount });
 
      setActiveSubcases(
        subcases
          .filter((s) => s.status !== "Resolved" && s.status !== "Closed")
          .map((s) => ({
            id: s.subcase_id,
            subject: s.subject || "No subject",
            caseId: s.case_id,
            department: s.department || "—",
            timeAgo: getTimeAgo(s.created_at),
          }))
      );
 
      const eightWeeksAgo = new Date();
      eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);
      const weekMap: Record<string, number> = {};
      subcases
        .filter((s) => new Date(s.created_at) >= eightWeeksAgo)
        .forEach((s) => {
          const d = new Date(s.created_at);
          const key = `${d.toLocaleString("default", { month: "short" })} W${Math.ceil(d.getDate() / 7)}`;
          weekMap[key] = (weekMap[key] || 0) + 1;
        });
      setChartData(Object.entries(weekMap).map(([week, subcases]) => ({ week, subcases })));
    };
 
    fetchStats();
  }, [employee, location.pathname]);
 
  return (
    <div
      className="min-h-screen bg-[#EEF2F7] dark:bg-[#18122B] text-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <EmployeeNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onProfileClick={handleProfileClick}
      />
 
      <div className="mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-gray-500 dark:text-[#9d8fc4] text-sm mt-0.5">Daily Activity</p>
        </div>
 
        {/* ROW 1 — Stat Cards + Department Breakdown + Active Subcases */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mb-4">
          <div className="sm:col-span-2 lg:col-span-3">
            <EmployeeStatCards stats={stats} />
          </div>
          <div className="sm:col-span-2 lg:col-span-5">
            <EmployeeDepartmentBreakdown data={deptData} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <EmployeeActiveSubcases
              subcases={activeSubcases}
              onOpen={(id) => navigate(`/employee/my-subcases/${id}`)}
            />
          </div>
        </div>
 
        {/* ROW 2 — Weekly Chart full width */}
        <div className="mb-4">
          <EmployeeSubcasesChart data={chartData} />
        </div>
      </div>
    </div>
  );
}