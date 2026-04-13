import React from "react";

export type CasesTableProps = {
  cases: Array<{
    caseId: string;
    customer: string;
    subject: string;
    channel: string;
    channelIcon: React.ReactNode;
    contact: string;
    priority: string;
    status: string;
    assignedAgent: string;
    onViewCase?: (caseId: string) => void;
  }>;
};

export const CasesTable: React.FC<CasesTableProps> = ({ cases }) => (
  <div className="rounded-lg shadow-md overflow-hidden bg-[#e6ecf5] dark:bg-[#23243a]">
    <table className="min-w-full text-sm table-fixed">
      <thead>
        <tr className="bg-[#29406a] text-white dark:bg-[#393053] dark:text-[#c4a8ff]">
          <th className="py-2 px-4 text-left font-semibold w-[10%]">Case ID</th>
          <th className="py-2 px-4 text-left font-semibold w-[15%]">Customer</th>
          <th className="py-2 px-4 text-left font-semibold w-[15%]">Subject</th>
          <th className="py-2 px-4 text-left font-semibold w-[12%]">Channel</th>
          <th className="py-2 px-4 text-left font-semibold w-[10%]">Contact</th>
          <th className="py-2 px-4 text-left font-semibold w-[10%]">Priority</th>
          <th className="py-2 px-4 text-left font-semibold w-[10%]">Status</th>
          <th className="py-2 px-4 text-left font-semibold w-[18%]">Assigned Agent</th>
        </tr>
      </thead>
      <tbody>
        {cases.map((c) => (
          <tr key={c.caseId} className="border-b last:border-b-0 bg-white hover:bg-[#f5f7fa] dark:bg-[#23243a] dark:hover:bg-[#393053]">
            <td
              className="py-2 px-4 underline cursor-pointer text-[#29406a] dark:text-[#c4a8ff] hover:text-blue-700 dark:hover:text-blue-300"
              title="View Case Details"
              onClick={() => c.onViewCase && c.onViewCase(c.caseId)}
            >
              {c.caseId}
            </td>
            <td className="py-2 px-4 text-[#18122B] dark:text-[#e2d4ff]">{c.customer}</td>
            <td className="py-2 px-4 text-[#18122B] dark:text-[#e2d4ff]">{c.subject}</td>
            <td className="py-2 px-4">
              <div className="flex items-center gap-1.5">
                {c.channelIcon}
                <span className="text-[#29406a] font-medium dark:text-[#c4a8ff]">{c.channel}</span>
              </div>
            </td>
            <td className="py-2 px-4 text-[#18122B] dark:text-[#e2d4ff]">{c.contact}</td>
            <td className="py-2 px-4">
              <span className="inline-block px-3 py-1 rounded-full bg-[#ed2323] text-white font-bold text-xs">{c.priority}</span>
            </td>
            <td className="py-2 px-4">
              <span className="inline-block px-3 py-1 rounded-full bg-[#bdbdbd] dark:bg-[#393053] text-[#18122B] dark:text-white font-semibold text-xs">{c.status}</span>
            </td>
            <td className="py-2 px-4 text-[#18122B] dark:text-[#e2d4ff]">{c.assignedAgent}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
