import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../adminNavBar/adminNavBar";
import SlaTable from "./components/slaTable";
import { useEffect, useState } from "react";
import type { TCaseDB } from "../Cases/Dashboard/tableComponents/caseDB.type";
import type { TCaseLog } from "../Cases/CaseDetail/CaseAuditLog.type";
import { supabase } from "@/lib/supabaseClient";

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/dashboard",
  agents: "/agents",
  "customer": "/customer",
  cases: "/cases",
  "sla-escalation": "/sla-escalation",
}

const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/admin-profile": "admin-profile",
};

export default function SLAandEscalation() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cases, setCases] = useState<TCaseDB[]>([]);
  const [filterColumn] = useState("");
  const [filterValue] = useState("");
  const [filteredCases, setFilteredCases] = useState<TCaseDB[]>([]);
  const [latestAuditLogs, setLatestAuditLogs] = useState<Record<string, TCaseLog>>({});
  const [loading, setLoading] = useState(false);

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "sla-escalation";

  const handleNavigate = (key: string) => {
    const route = NAV_ROUTES[key];
    if (route) navigate(route);
  };

  const fetchCases = async () => {
      setLoading(true);
      const { data, error } = await supabase.from("cases").select("*")
        .order("created_at", { ascending: true });
      if (error) console.error(error);
      else {
          setCases(data || []);
          setFilteredCases(data || []);
      }
      setLoading(false);
  };

const fetchAuditLogs = async () => {
  const caseIds = cases.map((c) => c.case_id);

  if (caseIds.length === 0) return;

  const { data, error } = await supabase
    .from("case_audit_logs")
    .select("*")
    .eq("field_name", "priority")
    .in("case_id", caseIds)
    .order("changed_at", { ascending: false });

  if (error) {
    console.error(error);
    return;
  }

  const latestMap: Record<string, TCaseLog> = {};

  data?.forEach((log: TCaseLog) => {
    const key = String(log.case_id);
    if (!latestMap[key]) {
      latestMap[key] = log;
    }
  });

  setLatestAuditLogs(latestMap);
};

  useEffect(() => {
      fetchCases();
  }, []);

  useEffect(() => {
    if (cases.length > 0) {
      fetchAuditLogs();
    }
  }, [cases]);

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

      <div className="  mx-auto px-6 py-8">
        <div className='w-full'>
            <h1 className="text-3xl font-extrabold tracking-tight mb-1">SLA & Escalation</h1>
            <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm">Manage SLA & Escalation</p>
        
        </div>
        
        {loading ? (
          <div className="py-10 text-center text-gray-600 dark:text-gray-300">
            Loading cases...
          </div>
        ) : (
          <SlaTable
            onRefresh={() => {
              fetchCases();
              fetchAuditLogs();
            }}
            cases={filteredCases}
            filterColumn={filterColumn}
            filterValue={filterValue}
            latestAuditLogs={latestAuditLogs}
          />
        )}
      </div>
    </div>
  );
}