import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import AgentNavbar from "../agentNavBar/agentNavBar";
import { AgentStatCards } from "./DashboardAgentsComponents/AgentStatCards";
import { AgentMessages } from "./DashboardAgentsComponents/AgentMessages";
import { AgentSLAAlerts } from "./DashboardAgentsComponents/AgentSLAAlerts";
import { AgentAssignedCasesChart } from "./DashboardAgentsComponents/AgentAssignedCasesChart";
import { AgentCaseStatusBreakdown } from "./DashboardAgentsComponents/AgentCaseStatusBreakdown";
import { useAgent } from "../AgentContext/AgentContext";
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

const DEFAULT_STATS = {
  priorityToday: [] as any[],
  lastResolvedTime: 0,
  slaAtRisk: 0,
  resolved: 0,
  fastestResolved: 0,
};

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AgentDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { agent } = useAgent();
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [, setLoading] = useState(true);
  const [caseStatus, setCaseStatus] = useState({ open: 0, pending: 0, inProgress: 0, resolved: 0 });
  const [slaAlerts, setSlaAlerts] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [chartData, setChartData] = useState<{ week: string; cases: number }[]>([]);

  const activePage = ROUTE_TO_KEY[location?.pathname || ""] ?? "dashboard";
  const handleNavigate = (key: string): void => { const r = NAV_ROUTES[key]; if (r) navigate(r); };
  const handleProfileClick = () => navigate("/agent/agent-profile");

  useEffect(() => {
    if (!agent || !agent.emp_id) return;
    setLoading(true);

    const fetchStats = async () => {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayStartISO = todayStart.toISOString();

      const { data: agentCases } = await supabase
        .from("cases")
        .select("case_id, created_at, assigned_at, status")
        .eq("assigned_to", agent.emp_id);

      const allCaseIds = (agentCases || []).map((c: any) => c.case_id);
      const activeCases = (agentCases || []).filter((c: any) => c.status !== "Resolved");

      const caseCreatedMap: Record<string, string> = {};
      const caseAssignedMap: Record<string, string> = {};
      (agentCases || []).forEach((c: any) => {
        caseCreatedMap[c.case_id] = c.created_at;
        caseAssignedMap[c.case_id] = c.assigned_at || c.created_at;
      });

      if (allCaseIds.length === 0) {
        setMessages([]);
        setLoading(false);
        return;
      }

      const { data: allMsgs } = await supabase
        .from("messages")
        .select("message_id, case_id, message_text, sent_at, sender_type")
        .in("case_id", allCaseIds)
        .order("sent_at", { ascending: false });

      const realMessages = activeCases.map((c: any) => {
        const lastCustomerMsg = (allMsgs || []).find(
          (m: any) => m.case_id === c.case_id && m.sender_type === "customer"
        );
        return {
          id: c.case_id,
          senderName: `Case #${c.case_id}`,
          preview: lastCustomerMsg?.message_text || "No messages yet",
          timeAgo: getTimeAgo(caseAssignedMap[c.case_id]),
          avatarColor: "#1F427A",
          caseId: c.case_id,
        };
      });
      setMessages(realMessages);

      const { data: resolvedToday } = await supabase
        .from("cases")
        .select("case_id, created_at, assigned_at, closed_at")
        .eq("assigned_to", agent.emp_id)
        .eq("status", "Resolved")
        .gte("closed_at", todayStartISO)
        .order("closed_at", { ascending: false })
        .limit(1);

      const latestResolved = resolvedToday?.[0];
      const lastResolvedTime = latestResolved?.closed_at
        ? Math.round(
            (new Date(latestResolved.closed_at).getTime() -
              new Date(latestResolved.assigned_at ?? latestResolved.created_at).getTime()) / 60000
          )
        : 0;

      const { data: priorityToday } = await supabase
        .from("cases")
        .select("case_id, priority, created_at")
        .eq("assigned_to", agent.emp_id)
        .eq("priority", "High")
        .gte("created_at", todayStartISO);

      const now = new Date().toISOString();
      const { data: slaAlertCases, count: slaAtRisk } = await supabase
        .from("cases")
        .select("case_id, priority, SLA_due", { count: "exact" })
        .eq("assigned_to", agent.emp_id)
        .lt("SLA_due", now)
        .neq("status", "Resolved");
      setSlaAlerts(
        (slaAlertCases || []).map((c: any) => ({
          id: c.case_id,
          caseId: c.case_id,
          priority: c.priority || "High",
          SLA_due: c.SLA_due,
        }))
      );

      const { count: resolved, data: resolvedCases } = await supabase
        .from("cases")
        .select("case_id, created_at, assigned_at, closed_at", { count: "exact" })
        .eq("assigned_to", agent.emp_id)
        .eq("status", "Resolved");

      let fastestResolved = 0;
      if (resolvedCases && resolvedCases.length > 0) {
        const times = resolvedCases
          .filter((c: any) => c.closed_at)
          .map((c: any) =>
            (new Date(c.closed_at).getTime() - new Date(c.assigned_at ?? c.created_at).getTime()) / 60000
          );
        fastestResolved = times.length > 0 ? Math.round(Math.min(...times)) : 0;
      }

      const [
        { count: open = 0 },
        { count: pending = 0 },
        { count: inProgress = 0 },
        { count: resolvedStatus = 0 },
      ] = await Promise.all([
        supabase.from("cases").select("case_id", { count: "exact", head: true }).eq("assigned_to", agent.emp_id).eq("status", "New"),
        supabase.from("cases").select("case_id", { count: "exact", head: true }).eq("assigned_to", agent.emp_id).eq("status", "To Do"),
        supabase.from("cases").select("case_id", { count: "exact", head: true }).eq("assigned_to", agent.emp_id).eq("status", "In Progress"),
        supabase.from("cases").select("case_id", { count: "exact", head: true }).eq("assigned_to", agent.emp_id).eq("status", "Resolved"),
      ]);
      setCaseStatus({ open: open ?? 0, pending: pending ?? 0, inProgress: inProgress ?? 0, resolved: resolvedStatus ?? 0 });

      setStats({
        priorityToday: priorityToday ?? [],
        lastResolvedTime,
        slaAtRisk: slaAtRisk ?? 0,
        resolved: resolved ?? 0,
        fastestResolved,
      });

      const eightWeeksAgo = new Date();
      eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);
      const { data: weeklyCases } = await supabase
        .from("cases")
        .select("case_id, created_at")
        .eq("assigned_to", agent.emp_id)
        .gte("created_at", eightWeeksAgo.toISOString())
        .order("created_at", { ascending: true });

      const weekMap: Record<string, number> = {};
      (weeklyCases || []).forEach((c: any) => {
        const d = new Date(c.created_at);
        const month = d.toLocaleString("default", { month: "short" });
        const weekNum = Math.ceil(d.getDate() / 7);
        const key = `${month} W${weekNum}`;
        weekMap[key] = (weekMap[key] || 0) + 1;
      });
      setChartData(Object.entries(weekMap).map(([week, cases]) => ({ week, cases })));
      setLoading(false);
    };

    fetchStats();
  }, [agent, location.pathname]);

  return (
    <div
      className="min-h-screen bg-[#EEF2F7] dark:bg-[#18122B] text-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <AgentNavbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onProfileClick={handleProfileClick}
        agentName="Agent"
      />

      <div className="mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-gray-500 dark:text-[#9d8fc4] text-sm mt-0.5">Daily Activity</p>
        </div>

        {/* ROW 1 — Stat Cards + Donut + SLA Alerts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mb-4">
          <div className="sm:col-span-2 lg:col-span-3">
            <AgentStatCards stats={stats} />
          </div>
          <div className="sm:col-span-2 lg:col-span-5">
            <AgentCaseStatusBreakdown status={caseStatus} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <AgentSLAAlerts
              alerts={slaAlerts}
              onOpen={(id) => navigate(`/agent/my-cases/${id}`)}
            />
          </div>
        </div>

        {/* ROW 2 — Messages + Assigned Cases Chart */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mb-4">
          <div className="sm:col-span-1 lg:col-span-4">
            <AgentMessages
              messages={messages}
              onOpen={(_msgId, caseId) => {
                if (caseId) navigate(`/agent/my-cases/${caseId}`);
              }}
            />
          </div>
          <div className="sm:col-span-1 lg:col-span-8">
            <AgentAssignedCasesChart data={chartData} />
          </div>
        </div>
      </div>
    </div>
  );
}