import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import type { TCaseDB } from "@/app/admin/Cases/Dashboard/tableComponents/caseDB.type";
import { supabase } from "@/lib/supabaseClient";
import EmployeeNavbar from "../employeeNavBar/employeeNavBar";
import SubcaseTable from "../../agent/SubCases/subCaseTable";
import SubcaseCards from "./subcaseCards";

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/employee/dashboard",
  "my-subcases": "/employee/my-subcases",
  "department-subcases": "/employee/department-subcases",
};

const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/employee/employee-profile": "employee-profile",
};

export default function MySubCases() {
  const navigate = useNavigate();
  const location = useLocation();
  const [subcases, setSubcases] = useState<TCaseDB[]>([]);
  const [filteredSubcases, setFilteredSubcases] = useState<TCaseDB[]>([]);
  const [priorityFilter, ] = useState("all");
  const [statusFilter, ] = useState("all");
  const [employeeName, setEmployeeName] = useState("Employee");
  const [loading, setLoading] = useState(true);

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "my-subcases";

  const handleNavigate = (key: string): void => {
    const route = NAV_ROUTES[key];
    if (route) navigate(route);
  };

  const handleProfileClick = () => {
    navigate("/employee/employee-profile");
  };

  useEffect(() => {
    const initialize = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: emp } = await supabase
        .from("subcase_employee")
        .select("subcase_emp_id, name")
        .eq("auth_id", user.id)
        .maybeSingle();

      if (emp) {
        setEmployeeName(emp.name || "Employee");
        fetchSubcases(emp.subcase_emp_id);
      }
    };

    initialize();
  }, []);

  const fetchSubcases = async (empId: string) => {
    const { data, error } = await supabase
      .from("subcases")
      .select("*")
      .eq("assigned_to", empId)
      .order("created_at", { ascending: true });

    if (error) console.error("Error fetching subcases:", error);
    else {
      setSubcases(data || []);
      setFilteredSubcases(data || []);
      setLoading(false);
    }
  };

  useEffect(() => {
    let updated = subcases;
    if (priorityFilter !== "all") {
      updated = updated.filter(
        (c) => c.priority?.toLowerCase() === priorityFilter
      );
    }
    if (statusFilter !== "all") {
      updated = updated.filter(
        (c) => c.status?.toLowerCase() === statusFilter
      );
    }
    setFilteredSubcases(updated);
  }, [subcases, priorityFilter, statusFilter]);

  return (
    <div
      className="min-h-screen bg-[#f4f7fa] text-[#18122B] dark:bg-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <EmployeeNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onProfileClick={handleProfileClick}
        employeeName={employeeName}
      />

      <div className="mx-auto px-6 py-8">
        <div className="w-full justify-between flex items-center">
          <div className="flex flex-col">
            <h1 className="text-3xl font-extrabold tracking-tight mb-1">My Subcases</h1>
            <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm mb-6">
              View all subcases assigned to you
            </p>
          </div>
        </div>

        <SubcaseCards cases={filteredSubcases} />

        <SubcaseTable subcaseDetails={filteredSubcases} pageSize={5} loading={loading}/>
      </div>
    </div>
  );
}