import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface DeptStat {
  department: string;
  count: number;
  resolved: number;
}

const DEPT_COLORS = [
  "#1F427A", "#579B7A", "#7c3aed", "#f59e0b",
  "#ef4444", "#06b6d4", "#ec4899",
];

export function DashboardCasesByDepartment() {
  const [depts, setDepts] = useState<DeptStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: cases }, { data: employees }] = await Promise.all([
        supabase.from("cases").select("assigned_to, status"),
        supabase.from("employee").select("emp_id, department"),
      ]);

      if (!cases || !employees) return;

      const empToDept: Record<string, string> = {};
      employees.forEach((e) => {
        if (e.emp_id && e.department) empToDept[e.emp_id] = e.department;
      });

      const deptMap: Record<string, { count: number; resolved: number }> = {};
      cases.forEach((c) => {
        if (!c.assigned_to) return;
        const dept = empToDept[c.assigned_to];
        if (!dept) return;
        if (!deptMap[dept]) deptMap[dept] = { count: 0, resolved: 0 };
        deptMap[dept].count++;
        if (c.status === "Resolved") deptMap[dept].resolved++;
      });

      setDepts(
        Object.entries(deptMap)
          .map(([department, { count, resolved }]) => ({ department, count, resolved }))
          .sort((a, b) => b.count - a.count)
      );
      setLoading(false);
    };
    fetchData();
  }, []);

  const max = depts[0]?.count ?? 1;

  return (
    <div
      className="h-full bg-white dark:bg-[#1e1e2e] rounded-2xl border border-gray-100 dark:border-[#2e2f47] flex flex-col p-4 sm:p-5"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}
    >
      <p className="text-sm font-bold text-[#18122B] dark:text-white mb-4 tracking-wide">
        Cases by Department
      </p>

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : depts.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
      ) : (
        <div className="flex flex-col gap-3 sm:gap-4 flex-1 justify-center">
          {depts.map(({ department, count, resolved }, i) => {
            const pct = Math.round((count / max) * 100);
            const color = DEPT_COLORS[i % DEPT_COLORS.length];
            return (
              <div key={department}>
                <div className="flex justify-between items-center mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                    <span className="text-xs font-semibold text-[#18122B] dark:text-[#e2d4ff] truncate">
                      {department}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-gray-400 dark:text-[#9d8fc4]">
                      {resolved}/{count} resolved
                    </span>
                    <span className="text-xs font-bold" style={{ color }}>{count}</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-[#2e2f47] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}