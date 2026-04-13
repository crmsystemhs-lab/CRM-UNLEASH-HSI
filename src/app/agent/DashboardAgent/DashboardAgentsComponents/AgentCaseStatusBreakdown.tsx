import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

type TCaseStatus = {
  open: number;
  pending: number;
  inProgress: number;
  resolved: number;
};

const STATUS_CONFIG = [
  { key: "New",         color: "#1F427A" },
  { key: "To Do",       color: "#579B7A" },
  { key: "In Progress", color: "#f59e0b" },
  { key: "Resolved",    color: "#8fa6a0" },
];

export function AgentCaseStatusBreakdown({ status }: { status: TCaseStatus }) {
  const raw: Record<string, number> = {
    New:           status.open,
    "To Do":       status.pending,
    "In Progress": status.inProgress,
    Resolved:      status.resolved,
  };

  const data = STATUS_CONFIG
    .map(({ key, color }) => ({ name: key, value: raw[key] ?? 0, color }))
    .filter((d) => d.value > 0);

  const total = status.open + status.pending + status.inProgress + status.resolved;

  return (
    <div
      className="rounded-2xl bg-white dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2e2f47] p-4 sm:p-5 flex flex-col h-full"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}
    >
      <p className="text-sm font-bold text-[#18122B] dark:text-white mb-4 tracking-wide">
        My Case Status
      </p>

      <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10">
        {/* Donut Chart */}
        <div className="relative shrink-0" style={{ width: 160, height: 160 }}>
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie
                data={data.length > 0 ? data : [{ name: "Empty", value: 1, color: "#e5e7eb" }]}
                cx="50%" cy="50%"
                innerRadius={48} outerRadius={72}
                paddingAngle={data.length > 1 ? 2 : 0}
                dataKey="value"
                startAngle={90} endAngle={-270}
                strokeWidth={0}
              >
                {(data.length > 0 ? data : [{ name: "Empty", value: 1, color: "#e5e7eb" }]).map((entry) => (
                  <Cell key={entry.name} fill={entry.color} stroke="none" />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl sm:text-3xl font-black text-[#18122B] dark:text-white leading-none">{total}</span>
            <span className="text-xs text-gray-400 font-semibold">Total</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2.5 w-full sm:w-auto">
          {STATUS_CONFIG.map(({ key, color }) => {
            const value = raw[key] ?? 0;
            const pct = total > 0 ? Math.round((value / total) * 100) : 0;
            return (
              <div key={key} className="flex items-center gap-2 sm:gap-3">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
                <span className="text-sm font-semibold text-[#18122B] dark:text-[#e2d4ff] flex-1 sm:w-24">{key}</span>
                <span className="text-xs font-bold text-gray-400 dark:text-[#9d8fc4]">{value}</span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white shrink-0" style={{ background: color }}>
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}