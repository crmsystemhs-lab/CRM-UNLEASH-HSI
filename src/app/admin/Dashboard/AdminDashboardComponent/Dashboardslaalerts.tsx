import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";

interface SLAAlert {
  case_id: number;
  subject: string;
  SLA_due: string;
  isBreached: boolean;
}

export function DashboardSLAAlerts() {
  const [alerts, setAlerts] = useState<SLAAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const now = new Date();
      const soonThreshold = new Date(now.getTime() + 2 * 60 * 60 * 1000);

      const { data: cases } = await supabase
        .from("cases")
        .select("case_id, subject, status, SLA_due, assigned_to")
        .neq("status", "Resolved")
        .not("SLA_due", "is", null)
        .order("SLA_due", { ascending: true })
        .limit(20);

      if (!cases) return;

      const result = cases
        .map((c) => {
          const due = new Date(c.SLA_due);
          const isBreached = due < now;
          const isNearBreach = due >= now && due <= soonThreshold;
          return { ...c, isBreached, isNearBreach };
        })
        .filter((c) => c.isBreached || c.isNearBreach);

      setAlerts(result);
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div
      className="rounded-2xl bg-white dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2e2f47] p-5 flex flex-col"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)", height: "220px" }}
    >
      {/* Header */}
      <p className="text-xs font-bold tracking-wide text-gray-500 dark:text-gray-400 mb-4 shrink-0">
        SLA Alerts
      </p>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 min-h-0">
        {loading ? (
          <p className="text-sm text-gray-400 text-center py-6">Loading...</p>
        ) : alerts.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No SLA alerts</p>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.case_id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-red-50 dark:bg-[#2a1f1f] border border-red-100 dark:border-[#3d2020] shrink-0"
            >
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                  Case ID: <span className="font-bold">{alert.case_id}</span>
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {alert.SLA_due && (
                    <span>Due: {new Date(alert.SLA_due).toLocaleString()}</span>
                  )}
                </p>
                <p
                  className="text-xs mt-0.5 font-medium"
                  style={{ color: alert.isBreached ? "#dc2626" : "#d97706" }}
                >
                  {alert.isBreached ? "SLA Breached" : "Warning: SLA Near Breach"}
                </p>
              </div>
              <button
                onClick={() => navigate(`/cases/${alert.case_id}`)}
                className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#1F427A] dark:bg-[#2a3f6f] text-white hover:bg-[#17336A] dark:hover:bg-[#1f3060] transition-colors"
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