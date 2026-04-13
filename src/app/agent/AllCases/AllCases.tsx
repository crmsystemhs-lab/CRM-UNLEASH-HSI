import { useNavigate, useLocation } from "react-router-dom";
import AgentNavbar from "../agentNavBar/agentNavBar";
import CaseTable from "@/app/admin/Cases/Dashboard/components/caseTable";
import Cards from "@/app/admin/Cases/Dashboard/components/cards";
import Filter from "@/app/admin/Cases/Dashboard/components/filter";
import Search from "@/app/admin/Cases/Dashboard/components/search";
import { useEffect, useState } from "react";
import type { TCaseDB } from "@/app/admin/Cases/Dashboard/tableComponents/caseDB.type";
import { supabase } from "@/lib/supabaseClient";

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/agent/dashboard",
  "my-cases": "/agent/my-cases",
  "all-cases": "/agent/all-cases",
};

const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/agent/agent-profile": "agent-profile",
};

export default function AllCases() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cases, setCases] = useState<TCaseDB[]>([]);
  const [filterColumn, ] = useState("");
  const [filterValue, ] = useState("");
  const [filteredCases, setFilteredCases] = useState<TCaseDB[]>([]);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "all-cases";

  const handleNavigate = (key: string): void => {
    const route = NAV_ROUTES[key];
    if (route) navigate(route);
  };

  const handleProfileClick = () => {
    navigate("/agent/agent-profile");
  };

  const fetchCases = async () => {
    const { data, error } = await supabase.from("cases").select("*")
      .order("created_at", { ascending: true });
    if (error) console.error(error);
    else {
      setCases(data || []);
      setFilteredCases(data || []);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleClearFilter = () => {
    setPriorityFilter("all");
    setStatusFilter("all");
  };

  useEffect(() => {
    let updated = cases;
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

      <div className="mx-auto px-6 py-8">
        <div className="w-full justify-between flex items-center">
          <div className="flex flex-col">
            <h1 className="text-3xl font-extrabold tracking-tight mb-1">All Cases</h1>
            <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm mb-6">View All Cases</p>
          </div>
        </div>

        <Cards cases={cases} />

        <div className="w-full flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between mt-4">
          <div className="w-full sm:w-72 shrink-0">
            <Search
              data={cases}
              onSearch={setFilteredCases}
              searchKeys={["case_id", "contact", "subject"]}
              placeholder="Search Case ID, Contact, Subject..."
            />
          </div>
          <Filter
            cases={cases}
            priorityFilter={priorityFilter}
            statusFilter={statusFilter}
            onPriorityChange={setPriorityFilter}
            onStatusChange={setStatusFilter}
            onClearFilter={handleClearFilter}
          />
        </div>

        <CaseTable onRefresh={fetchCases} cases={filteredCases} filterColumn={filterColumn} filterValue={filterValue} location="/agent/all-cases" loading={loading} />
      </div>
    </div>
  );
}