import CaseTable from "./Dashboard/components/caseTable"
import Cards from "./Dashboard/components/cards"
import { useEffect, useState } from "react"
import type { TCaseDB } from "./Dashboard/tableComponents/caseDB.type"
import { supabase } from "@/lib/supabaseClient"
import Search from "@/components/Search"
import Filter from "./Dashboard/components/filter"
import AddCase from "./Dashboard/addCase"
import { useNavigate } from "react-router-dom"
import Navbar from "../adminNavBar/adminNavBar"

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
}

type CustomerCaseDetailsProps = {
  urlPath: string;
};

export default function CaseDashboard({ urlPath }: CustomerCaseDetailsProps) {
    const activePage = ROUTE_TO_KEY[location.pathname] ?? urlPath
    const [cases, setCases] = useState<TCaseDB[]>([]);
    const [filterColumn, ] = useState("");
    const [filterValue, ] = useState("");
    const [filteredCases, setFilteredCases] = useState<TCaseDB[]>([]);
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true);

    const handleNavigate = (key: string) => {
        const route = NAV_ROUTES[key]
        if (route) navigate(route)
    }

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
          className="min-h-screen bg-[#EEF2F7] text-[#18122B] dark:bg-[#18122B] dark:text-white transition-colors duration-300"
          style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
        >
            <Navbar
                activePage={activePage}
                onNavigate={handleNavigate}
                adminName="Admin"
                onProfileClick={() => navigate("/admin-profile")}
            />

            <div className="mx-auto px-6 py-8">
                <div className='w-full justify-between flex items-center'>
                    <div className="flex flex-col">
                        <h1 className="text-3xl font-extrabold tracking-tight mb-1">Cases</h1>
                        <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm mb-6">View Cases</p>
                    </div>
                    <AddCase fetchCases={fetchCases}/>
                </div>

                <Cards cases={cases}/>

                <div className="w-full flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between">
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

                <CaseTable onRefresh={fetchCases} cases={filteredCases} filterColumn={filterColumn} filterValue={filterValue} location="/cases" loading={loading}/>
            </div>
        </div>
    )
}