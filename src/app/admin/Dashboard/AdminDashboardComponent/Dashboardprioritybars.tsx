import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const PRIORITY_CONFIG = [
  { key: "Critical", label: "Escalated", color: "#4c2fc7" },
  { key: "High",     label: "High",      color: "#6d28d9" },
  { key: "Medium",   label: "Medium",    color: "#7c3aed" },
  { key: "Low",      label: "Low",       color: "#a78bfa" },
];

export function DashboardPriorityBars() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: cases } = await supabase.from("cases").select("priority");
      if (!cases) return;
      const c: Record<string, number> = {};
      cases.forEach(({ priority }) => { if (priority) c[priority] = (c[priority] ?? 0) + 1; });
      setCounts(c);
      setTotal(cases.length);
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="h-full bg-white dark:bg-[#1e1e2e] rounded-2xl border border-gray-100 dark:border-[#2e2f47] flex flex-col justify-center px-6 py-6"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
      {loading ? (
        <p className="text-sm text-gray-400 text-center">Loading...</p>
      ) : (
        <div className="flex flex-col gap-6">
          {PRIORITY_CONFIG.map(({ key, label, color }) => {
            const count = counts[key] ?? 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={key}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-[#18122B] dark:text-[#e2d4ff]">{label}</span>
                  <span className="text-sm font-bold text-[#18122B] dark:text-[#e2d4ff]">{pct}%</span>
                </div>
                <div className="relative w-full h-2 bg-gray-100 dark:bg-[#2e2f47] rounded-full">
                  <div className="absolute left-0 top-0 h-2 rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: color }} />
                  <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white dark:border-[#1e1e2e] shadow-md"
                    style={{ left: `calc(${pct}% - 6px)`, background: color }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}