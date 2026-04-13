type TSLAAlert = {
  id: string;
  caseId: string;
  priority: "High" | "Medium" | "Low";
  SLA_due?: string;
};

const priorityColor: Record<string, string> = {
  High:   "text-red-500",
  Medium: "text-yellow-500",
  Low:    "text-green-500",
};

export function AgentSLAAlerts({
  alerts,
  onOpen,
}: {
  alerts: TSLAAlert[];
  onOpen: (id: string) => void;
}) {
  return (
    <div
      className="rounded-2xl bg-white dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2e2f47] p-4 sm:p-5 flex flex-col h-full"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)", maxHeight: "320px" }}
    >
      <p className="text-xs font-bold tracking-wide text-gray-500 dark:text-gray-400 mb-4 shrink-0">
        SLA Alerts
      </p>

      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 min-h-0">
        {alerts.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No SLA alerts</p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-red-50 dark:bg-[#2a1f1f] border border-red-100 dark:border-[#3d2020] shrink-0"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  Case ID: <span className="font-bold">{alert.caseId}</span>
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                  Priority:{" "}
                  <span className={`font-bold ${priorityColor[alert.priority]}`}>
                    {alert.priority}
                  </span>
                  {alert.SLA_due && (
                    <span className="ml-2">
                      Due: {new Date(alert.SLA_due).toLocaleString()}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => onOpen(alert.id)}
                className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#1F427A] text-white hover:bg-[#17336A] transition-colors"
              >
                Open
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}