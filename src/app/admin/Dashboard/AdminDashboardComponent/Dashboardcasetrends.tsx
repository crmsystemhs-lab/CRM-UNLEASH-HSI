import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/lib/supabaseClient";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function DashboardCaseTrends() {
  const [data, setData] = useState<{ day: string; Created: number; Resolved: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const now = new Date();
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);
      const { data: cases } = await supabase
        .from("cases")
        .select("created_at, closed_at, status")
        .gte("created_at", weekStart.toISOString());
      if (!cases) return;
      const days: { day: string; Created: number; Resolved: number }[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        days.push({ day: DAYS[d.getDay()], Created: 0, Resolved: 0 });
      }
      cases.forEach((c) => {
        const createdDay = DAYS[new Date(c.created_at).getDay()];
        const entry = days.find((d) => d.day === createdDay);
        if (entry) entry.Created++;
        if (c.status === "Resolved" && c.closed_at) {
          const resolvedDay = DAYS[new Date(c.closed_at).getDay()];
          const rEntry = days.find((d) => d.day === resolvedDay);
          if (rEntry) rEntry.Resolved++;
        }
      });
      setData(days);
      setLoading(false);
    };
    fetchData();
  }, []);

  const totalCreated = data.reduce((s, d) => s + d.Created, 0);
  const totalResolved = data.reduce((s, d) => s + d.Resolved, 0);

  return (
    <div
      className="h-full bg-white dark:bg-[#1e1e2e] rounded-2xl border border-gray-100 dark:border-[#2e2f47] p-4 sm:p-6 flex flex-col"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)", minHeight: 220 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-sm font-bold text-[#18122B] dark:text-white">Case Trends</p>
          <p className="text-xs text-gray-400 dark:text-[#9d8fc4] mt-0.5">
            New vs Resolved cases — last 7 days
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/40 px-2.5 sm:px-3 py-1.5 rounded-full">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6] shrink-0" />
            <span className="text-xs font-bold text-[#3b82f6]">Created</span>
            <span className="text-xs font-black text-[#3b82f6] ml-0.5">{totalCreated}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 sm:px-3 py-1.5 rounded-full">
            <span className="w-2.5 h-2.5 rounded-full bg-[#34d399] shrink-0" />
            <span className="text-xs font-bold text-[#34d399]">Resolved</span>
            <span className="text-xs font-black text-[#34d399] ml-0.5">{totalResolved}</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : (
        <div className="flex-1" style={{ minHeight: 160 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9ca3af", fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#1e1e2e", border: "none", borderRadius: 10, color: "white", fontSize: 12 }}
                cursor={{ stroke: "#e5e7eb", strokeWidth: 1 }}
                formatter={(value, name) => [value, name === "Created" ? "📥 Cases Created" : "✅ Cases Resolved"]}
              />
              <Line type="monotone" dataKey="Created" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: "#3b82f6", strokeWidth: 0 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Resolved" stroke="#34d399" strokeWidth={2.5} dot={{ r: 4, fill: "#34d399", strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}