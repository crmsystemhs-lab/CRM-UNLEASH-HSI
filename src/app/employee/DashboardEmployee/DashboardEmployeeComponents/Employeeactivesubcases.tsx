type TSubcase = {
  id: string;
  subject: string;
  caseId: string;
  department: string;
  timeAgo: string;
};

export function EmployeeActiveSubcases({
  subcases,
  onOpen,
}: {
  subcases: TSubcase[];
  onOpen: (subcaseId: string) => void;
}) {
  return (
    <div
      className="rounded-2xl bg-white dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2e2f47] flex flex-col h-full"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)", minHeight: "220px", maxHeight: "320px" }}
    >
      {/* Header */}
      <div className="shrink-0 px-5 pt-5 pb-3 border-b border-gray-100 dark:border-[#2e2f47]">
        <p className="text-xs font-bold tracking-wide text-gray-500 dark:text-gray-400">Active Subcases</p>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto px-5 py-2 min-h-0">
        {subcases.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No active subcases</p>
        ) : (
          <div className="flex flex-col">
            {subcases.map((sc) => (
              <div
                key={sc.id}
                className="flex items-center justify-between gap-3 py-3 border-b border-gray-100 dark:border-[#2e2f47] last:border-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ background: "linear-gradient(135deg,#6d28d9,#7c3aed)" }}
                  >
                    {sc.subject.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                      Subcase #{sc.id}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {sc.department} · Assigned {sc.timeAgo}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onOpen(sc.id)}
                  className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#1F427A] dark:bg-[#2a3f6f] text-white hover:bg-[#17336A] dark:hover:bg-[#1f3060] transition-colors"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}