import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

type TChartData = { week: string; cases: number };

export function AgentAssignedCasesChart({ data }: { data: TChartData[] }) {
  return (
    <div
      className="rounded-2xl bg-white dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2e2f47] p-4 sm:p-5 h-full"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}
    >
      <p className="text-sm font-bold text-gray-700 dark:text-gray-200 mb-4">
        Assigned Cases (Weekly)
      </p>

      {data.length === 0 ? (
        <div
          className="flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm font-semibold"
          style={{ height: 180 }}
        >
          No assigned cases
        </div>
      ) : (
        <div style={{ width: "100%", height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barSize={16} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                width={30}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  fontSize: 12,
                  border: "none",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
                cursor={{ fill: "rgba(31,66,122,0.05)" }}
              />
              <Bar dataKey="cases" fill="#4a7fd4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}