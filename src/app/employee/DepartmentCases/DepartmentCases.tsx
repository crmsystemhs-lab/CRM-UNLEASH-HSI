import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import EmployeeNavbar from "../employeeNavBar/employeeNavBar";
import SubcaseTable from "../../agent/SubCases/subCaseTable";
import SubcaseCards from "../mySubCases/subcaseCards";
import type { TSubcase } from "@/app/agent/SubCases/subcase.type";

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

export default function DepartmentCases() {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const [cases, setCases] = useState<TSubcase[]>([]);
  const [filteredCases, setFilteredCases] = useState<TSubcase[]>([]);

  const [priorityFilter, ] = useState("all");
  const [statusFilter, ] = useState("all");

  const [employeeName, setEmployeeName] = useState("Employee");
  const [department, setDepartment] = useState<string | undefined>();

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "department-subcases";

  const handleNavigate = (key: string): void => {
    const route = NAV_ROUTES[key];
    if (route) navigate(route);
  };

  const handleProfileClick = () => {
    navigate("/employee/employee-profile");
  };

  const fetchDepartmentSubcases = async (dept: string) => {
    const { data, error } = await supabase
      .from("subcases")
      .select("*")
      .eq("department", dept)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(error);
      return;
    }

    setCases(data || []);
    setFilteredCases(data || []);
    setLoading(false);
  };

  useEffect(() => {
    const initializePage = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: employee } = await supabase
        .from("subcase_employee")
        .select("name, department")
        .eq("auth_id", user.id)
        .maybeSingle();

      if (!employee) return;

      setEmployeeName(employee.name || "Employee");
      setDepartment(employee.department);

      if (employee.department) {
        fetchDepartmentSubcases(employee.department);
      }
    };

    initializePage();
  }, []);

  useEffect(() => {
    let updated = cases;
    setFilteredCases(updated);
  }, [cases, priorityFilter, statusFilter]);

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
        department={department}
      />

      <div className="mx-auto px-6 py-8">
        <div className="w-full justify-between flex items-center">
          <div className="flex flex-col">
            <h1 className="text-3xl font-extrabold tracking-tight mb-1">
              Department Subcases
            </h1>
            <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm mb-6">
              View subcases assigned to your department
            </p>
          </div>
        </div>

        <SubcaseCards cases={filteredCases} />

        <SubcaseTable subcaseDetails={cases} pageSize={5} loading={loading} />
      </div>
    </div>
  );
}