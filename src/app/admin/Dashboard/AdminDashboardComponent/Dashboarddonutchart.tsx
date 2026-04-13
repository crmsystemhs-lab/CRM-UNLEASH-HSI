import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { supabase } from "@/lib/supabaseClient";

const STATUS_CONFIG = [
  { key: "To Do",       color: "#2563eb" },
  { key: "In Progress", color: "#60a5fa" },
  { key: "Resolved",    color: "#7c3aed" },
  { key: "New",         color: "#f59e0b" },
];

export function DashboardDonutChart() {
  const [data, setData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: cases } = await supabase.from("cases").select("status");
      if (!cases) return;
      const counts: Record<string, number> = {};
      cases.forEach(({ status }) => { if (status) counts[status] = (counts[status] ?? 0) + 1; });
      setData(STATUS_CONFIG.map(({ key, color }) => ({ name: key, value: counts[key] ?? 0, color })).filter(d => d.value > 0));
      setLoading(false);
    };
    fetchData();
  }, []);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div
      className="h-full bg-white dark:bg-[#1e1e2e] rounded-2xl border border-gray-100 dark:border-[#2e2f47] flex flex-col p-4 sm:p-5"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)", minHeight: 220 }}
    >
      <p className="text-sm font-bold text-[#18122B] dark:text-white mb-4 tracking-wide">
        Cases by Status
      </p>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-400">Loading...</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
          <div className="relative shrink-0" style={{ width: 160, height: 160 }}>
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie
                  data={data.length > 0 ? data : [{ name: "Empty", value: 1, color: "#e5e7eb" }]}
                  cx="50%" cy="50%"
                  innerRadius={48} outerRadius={72}
                  paddingAngle={2} dataKey="value"
                  startAngle={90} endAngle={-270}
                >
                  {(data.length > 0 ? data : [{ name: "Empty", value: 1, color: "#e5e7eb" }]).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl sm:text-3xl font-black text-[#18122B] dark:text-white">{total}</span>
              <span className="text-xs text-gray-400 font-semibold">Total</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 w-full sm:w-auto">
            {data.map((entry) => {
              const pct = total > 0 ? Math.round((entry.value / total) * 100) : 0;
              return (
                <div key={entry.name} className="flex items-center gap-2 sm:gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ background: entry.color }} />
                  <span className="text-sm font-semibold text-[#18122B] dark:text-[#e2d4ff] flex-1 sm:w-24">{entry.name}</span>
                  <span className="text-xs font-bold text-gray-400 dark:text-[#9d8fc4]">{entry.value}</span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white shrink-0" style={{ background: entry.color }}>
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}