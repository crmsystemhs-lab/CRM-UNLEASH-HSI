import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface AgentPerf {
  id: string;
  name: string;
  role: string;
  assigned: number;
  resolved: number;
  lastResolvedMin: number;
}

export function DashboardAgentsPerformance() {
  const [agents, setAgents] = useState<AgentPerf[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: employees }, { data: subcaseEmployees }, { data: cases }] = await Promise.all([
        supabase.from("employee").select("emp_id, name, role"),
        supabase.from("subcase_employee").select("subcase_emp_id, name, role"),
        supabase.from("cases").select("assigned_to, status, created_at, assigned_at, closed_at").order("closed_at", { ascending: false }),
      ]);

      if (!cases) return;

      const allUsers = [
        ...(employees || []).map((e) => ({ id: e.emp_id, name: e.name, role: e.role ?? "agent" })),
        ...(subcaseEmployees || []).map((e) => ({ id: e.subcase_emp_id, name: e.name, role: e.role ?? "employee" })),
      ];

      const perf: AgentPerf[] = allUsers.map((user) => {
        const userCases = cases.filter((c) => c.assigned_to === user.id);
        const resolvedCases = userCases.filter((c) => c.status === "Resolved");
        const latestResolved = resolvedCases.find((c) => c.closed_at);
        const lastResolvedMin = latestResolved
          ? Math.round((new Date(latestResolved.closed_at).getTime() - new Date(latestResolved.assigned_at ?? latestResolved.created_at).getTime()) / 60000)
          : 0;
        return { id: user.id, name: user.name, role: user.role, assigned: userCases.length, resolved: resolvedCases.length, lastResolvedMin };
      });

      setAgents(perf.filter((a) => a.assigned > 0).sort((a, b) => b.assigned - a.assigned));
      setLoading(false);
    };
    fetchData();
  }, []);

  const formatTime = (min: number) => {
    if (!min || min <= 0) return "—";
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const getRoleBadge = (role: string) => {
    const n = role?.toLowerCase();
    if (n === "agent") return "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400";
    if (n === "employee") return "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400";
    return "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400";
  };

  return (
    <div
      className="w-full bg-white dark:bg-[#1e1e2e] rounded-2xl overflow-hidden border border-gray-100 dark:border-[#2e2f47] flex flex-col"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)", maxHeight: 340 }}
    >
      {/* Sticky Header */}
      <div className="shrink-0 overflow-x-auto">
        <Table className="min-w-[500px]">
          <TableHeader>
            <TableRow className="hover:bg-[#1F427A] dark:hover:bg-[#393053] border-none bg-[#1F427A] dark:bg-[#393053]">
              <TableHead className="text-white font-bold text-sm py-4 pl-4 sm:pl-6 w-[25%]">Name</TableHead>
              <TableHead className="text-white font-bold text-sm py-4 text-center w-[15%]">Role</TableHead>
              <TableHead className="text-white font-bold text-sm py-4 text-center w-[20%]">Case Assigned</TableHead>
              <TableHead className="text-white font-bold text-sm py-4 text-center w-[20%]">Case Resolved</TableHead>
              <TableHead className="text-white font-bold text-sm py-4 text-center w-[20%]">Last Resolved Time</TableHead>
            </TableRow>
          </TableHeader>
        </Table>
      </div>

      {/* Scrollable Rows */}
      <div className="overflow-y-auto overflow-x-auto flex-1">
        <Table className="min-w-[500px]">
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-gray-400 text-sm">Loading...</TableCell></TableRow>
            ) : agents.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-10 text-gray-400 text-sm">No data yet</TableCell></TableRow>
            ) : (
              agents.map((agent) => (
                <TableRow key={agent.id} className="hover:bg-gray-50 dark:hover:bg-[#2e2f47] border-b border-gray-100 dark:border-[#2e2f47]">
                  <TableCell className="py-4 pl-4 sm:pl-6 w-[25%]">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0" style={{ background: "linear-gradient(135deg,#1F427A,#2a5298)" }}>
                        {agent.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-[#18122B] dark:text-[#e2d4ff] truncate">{agent.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center w-[15%]">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${getRoleBadge(agent.role)}`}>{agent.role}</span>
                  </TableCell>
                  <TableCell className="text-center text-sm font-semibold text-[#18122B] dark:text-[#c4b5fd] w-[20%]">{agent.assigned}</TableCell>
                  <TableCell className="text-center text-sm font-semibold text-[#18122B] dark:text-[#c4b5fd] w-[20%]">{agent.resolved}</TableCell>
                  <TableCell className="text-center text-sm font-semibold text-gray-500 dark:text-[#9d8fc4] w-[20%]">{formatTime(agent.lastResolvedMin)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}