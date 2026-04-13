import { useLocation, useNavigate, useParams } from "react-router-dom";
import AgentNavbar from "../agentNavBar/agentNavBar";
import Navbar from "../../admin/adminNavBar/adminNavBar";
import EmployeeNavbar from "../../employee/employeeNavBar/employeeNavBar";
import Message from "./SubcaseDetails/message";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { TSubcase } from "./subcase.type";
import SubcaseDetails from "./SubcaseDetails/subdetails";

const ADMIN_NAV_ROUTES: Record<string, string> = {
  dashboard: "/dashboard",
  agents: "/agents",
  customer: "/customer",
  cases: "/cases",
  "sla-escalation": "/sla-escalation",
};

const AGENT_NAV_ROUTES: Record<string, string> = {
  dashboard: "/agent/dashboard",
  "my-cases": "/agent/my-cases",
  "all-cases": "/agent/all-cases",
};

const EMPLOYEE_NAV_ROUTES: Record<string, string> = {
  dashboard: "/employee/dashboard",
  "my-subcases": "/employee/my-subcases",
  "department-subcases": "/employee/department-subcases",
};

const ADMIN_ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(ADMIN_NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/admin-profile": "admin-profile",
};

const AGENT_ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(AGENT_NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/agent/agent-profile": "agent-profile",
};

const EMPLOYEE_ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(EMPLOYEE_NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/employee/employee-profile": "employee-profile",
};

type MyCaseDetailsProps = {
  urlPath: string;
};

export default function SubcaseDets({ urlPath }: MyCaseDetailsProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { subcase_id, case_id } = useParams();
    const [subcaseDetails, setSubcaseDetails] = useState<TSubcase | null>(null);

  const isAdmin = ["dashboard", "cases", "agents", "customer", "sla-escalation"].includes(urlPath);
  const isAgent = ["my-cases", "all-cases"].includes(urlPath);
  const isEmployee = ["my-subcases", "department-subcases"].includes(urlPath);

  const NAV_ROUTES = isAdmin
    ? ADMIN_NAV_ROUTES
    : isAgent
    ? AGENT_NAV_ROUTES
    : EMPLOYEE_NAV_ROUTES;

  const ROUTE_TO_KEY = isAdmin
    ? ADMIN_ROUTE_TO_KEY
    : isAgent
    ? AGENT_ROUTE_TO_KEY
    : EMPLOYEE_ROUTE_TO_KEY;

  const NavbarComponent = isAdmin
    ? Navbar
    : isAgent
    ? AgentNavbar
    : EmployeeNavbar;

  const activePage = ROUTE_TO_KEY[location.pathname] ?? urlPath;

  const handleNavigate = (key: string) => {
    const route = NAV_ROUTES[key];
    if (route) navigate(route);
  };

  const handleProfileClick = () => {
    if (isAdmin) {
      navigate("/admin-profile");
    } else if (isAgent) {
      navigate("/agent/agent-profile");
    } else {
      navigate("/employee/employee-profile");
    }
  };

  const fetchCase = async () => {
      const { data } = await supabase
        .from("subcases")
        .select("*")
        .eq("subcase_id", subcase_id)
        .maybeSingle();
  
      setSubcaseDetails(data);
    };
  
    useEffect(() => {
      fetchCase();
    }, [subcase_id]);

  return (
    <div
      className="min-h-screen bg-white text-[#18122B] dark:bg-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <NavbarComponent
        activePage={activePage}
        onNavigate={handleNavigate}
        onProfileClick={handleProfileClick}
        agentName="Agent"
      />

      <div className="mx-auto px-4 py-6">
        {isEmployee ? (
          <h2 className="text-2xl font-bold mb-4 dark:text-white" key={subcase_id}>
            Subcase: {subcase_id}
          </h2>
        ):(
          <h2 className="text-2xl font-bold mb-4 dark:text-white" key={subcase_id}>
            Case: {case_id} / Subcase: {subcase_id}
          </h2>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SubcaseDetails caseDetails={subcaseDetails ?? null} onRefresh={fetchCase}/>
          <Message subcase_id={subcase_id} case_id={case_id} />
        </div>
      </div>
    </div>
  );
}