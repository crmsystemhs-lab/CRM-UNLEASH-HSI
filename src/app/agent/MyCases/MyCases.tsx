import { useNavigate, useLocation } from "react-router-dom";
import AgentNavbar from "../agentNavBar/agentNavBar";
import CaseTable from "@/app/admin/Cases/Dashboard/components/caseTable";
import Cards from "@/app/admin/Cases/Dashboard/components/cards";
import Filter from "@/app/admin/Cases/Dashboard/components/filter";
import Search from "@/components/Search";
import { useEffect, useState } from "react";
import type { TCaseDB } from "@/app/admin/Cases/Dashboard/tableComponents/caseDB.type";
import { supabase } from "@/lib/supabaseClient";

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/agent/dashboard",
  "my-cases": "/agent/my-cases",
  "all-cases": "/agent/all-cases",
};

const ROUTE_TO_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])
);

export default function MyCases() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cases, setCases] = useState<TCaseDB[]>([]);
  const [filterColumn, ] = useState("");
  const [filterValue, ] = useState("");
  const [filteredCases, setFilteredCases] = useState<TCaseDB[]>([]);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "my-cases";

  const handleNavigate = (key: string): void => {
    const route = NAV_ROUTES[key];
    if (route) navigate(route);
  };

  const handleProfileClick = () => navigate("/agent/agent-profile");

  const fetchCases = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data: empData, error: empError } = await supabase
        .from("employee")
        .select("emp_id")
        .eq("auth_id", session.user.id)
        .single();
      if (empError) { console.error("Employee not found:", empError); return; }

      const { data: casesData, error: casesError } = await supabase
        .from("cases")
        .select("*")
        .eq("assigned_to", empData.emp_id)
        .order("created_at", { ascending: true });

      if (casesError) {
        console.error("Error fetching cases:", casesError);
      } else {
        setCases(casesData || []);
        setFilteredCases(casesData || []);
        setLoading(false);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    }
  };

  useEffect(() => { fetchCases(); }, []);

  const handleClearFilter = () => {
    setPriorityFilter("all");
    setStatusFilter("all");
  };

  useEffect(() => {
    let updated = cases;
    if (priorityFilter !== "all") {
      updated = updated.filter((c) => c.priority?.toLowerCase() === priorityFilter);
    }
    if (statusFilter !== "all") {
      updated = updated.filter((c) => c.status?.toLowerCase() === statusFilter);
    }
    setFilteredCases(updated);
  }, [cases, priorityFilter, statusFilter]);

  return (
    <div
      className="min-h-screen bg-[#f4f7fa] text-[#18122B] dark:bg-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <AgentNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onProfileClick={handleProfileClick}
        agentName="Agent"
      />

      <div className="mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-4 sm:mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-1">My Cases</h1>
          <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm">View Cases I Handle</p>
        </div>

        <Cards cases={cases} />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-6 sm:mt-10 gap-3">
          <Search
            data={cases}
            onSearch={setFilteredCases}
            searchKeys={["case_id", "contact", "subject"]}
            placeholder="Search Case ID, Contact, Subject..."
          />
          <Filter
            cases={cases}
            priorityFilter={priorityFilter}
            statusFilter={statusFilter}
            onPriorityChange={setPriorityFilter}
            onStatusChange={setStatusFilter}
            onClearFilter={handleClearFilter}
          />
        </div>

        {/* Responsive table wrapper */}
        <div className="overflow-x-auto mt-2">
          <CaseTable
            onRefresh={fetchCases}
            cases={filteredCases}
            filterColumn={filterColumn}
            filterValue={filterValue}
            location="/agent/my-cases"
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}