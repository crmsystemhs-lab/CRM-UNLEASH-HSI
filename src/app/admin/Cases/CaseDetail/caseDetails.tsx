import { useLocation, useNavigate, useParams } from "react-router-dom";
import Stepper from "./components/stepper";
import Details from "./components/details";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { TCaseDB } from "../Dashboard/tableComponents/caseDB.type";
import CaseTrail from "./components/caseTrail";
import type { TCaseLog } from "./CaseAuditLog.type";
import Concerns from "./components/concerns";
import Navbar from "../../adminNavBar/adminNavBar";
import SubcaseList from "../../../agent/SubCases/subcaseList";

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/dashboard",
  agents: "/agents",
  "customer": "/customer",
  cases: "/cases",
  "sla-escalation": "/sla-escalation",
};

const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/admin-profile": "admin-profile",
};

type MyCaseDetailsProps = {
  urlPath: string;
};

export default function caseDetails({ urlPath }: MyCaseDetailsProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const activePage = ROUTE_TO_KEY[location.pathname] ?? urlPath;
  const { case_id } = useParams();
  const [caseDetails, setCaseDetails] = useState<TCaseDB | null>(null);
  const [caseLog, setCaseLog] = useState<TCaseLog[]>([]);
  const [changedBy, setChangedBy] = useState<TCaseLog[]>([]);

  const handleNavigate = (key: string) => {
    const route = NAV_ROUTES[key];
    if (route) navigate(route);
  };

  const fetchCase = async () => {
    const { data } = await supabase
      .from("cases")
      .select("*")
      .eq("case_id", case_id)
      .maybeSingle();

    setCaseDetails(data);
  };

  useEffect(() => {
    fetchCase();
  }, [case_id]);

  const fetchChangedBy = async () => {
    const updatedEvents = await Promise.all(
      caseLog.map(async (event) => {
        let userName = "Unknown User";

        const { data: emp } = await supabase
          .from("employee")
          .select("name")
          .eq("auth_id", event.changed_by)
          .maybeSingle();

        if (emp && emp.name) {
          userName = emp.name;
        } else {
          const { data: admin } = await supabase
            .from("admin_users")
            .select("name")
            .eq("id", event.changed_by)
            .maybeSingle();

          if (admin && admin.name) userName = admin.name;
        }

        return {
          ...event,
          changed_by: userName,
        };
      })
    );

    setChangedBy(updatedEvents);
  };

  useEffect(() => {
    fetchChangedBy();
  }, [caseLog]);

  useEffect(() => {
    if (!case_id) return;

    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from("case_audit_logs")
        .select("*")
        .eq("case_id", case_id)
        .order("changed_at", { ascending: false });
      
      if (error) console.error(error);
      else setCaseLog(data || []);
    };

    fetchLogs();

    const interval = setInterval(fetchLogs, 3000);

    return () => clearInterval(interval);
  }, [case_id]);

  return (
    <div
      className="min-h-screen bg-white text-[#18122B] dark:bg-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        adminName="Admin"
        onProfileClick={() => navigate("/admin-profile")}
      />

      <div className="  mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold mb-4 dark:text-white">Case: {case_id}</h2>

        <Stepper caseDetails={caseDetails ?? null}/>

        <div className="grid grid-cols-3 gap-4">
          <Details caseDetails={caseDetails ?? null} onRefresh={fetchCase}/>
          <Concerns case_id={case_id}/>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <CaseTrail caseDetails={caseDetails ?? null} events={changedBy.length > 0 ? changedBy : caseLog}/>
          <SubcaseList case_id={case_id}/>
        </div>
      </div>
    </div>
  )
}
