import React from "react";

export type CaseDetailsCardProps = {
  customerName: string;
  channel: string;
  createdAt: string;
  contact: string;
  priority: string;
  status: string;
  assignedAgent: string;
  slaTimeLeft: string;
};

export const CaseDetailsCard: React.FC<CaseDetailsCardProps> = ({
  customerName,
  channel,
  createdAt,
  contact,
  priority,
  status,
  assignedAgent,
  slaTimeLeft,
}) => (
  <div className="col-span-1 bg-[#e6ecf5] dark:bg-[#23243a] rounded-xl shadow-md p-5">
    <h3 className="font-bold text-base mb-4 border-b border-[#c9d4e8] dark:border-[#393053] pb-2 text-[#18122B] dark:text-white">
      Case Details
    </h3>
    <div className="grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Customer Name</div>
      <div className="font-medium text-[#18122B] dark:text-[#e2d4ff]">{customerName}</div>
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Channel</div>
      <div className="font-medium text-[#18122B] dark:text-[#e2d4ff]">{channel}</div>
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Created At</div>
      <div className="font-medium text-[#18122B] dark:text-[#e2d4ff]">{createdAt}</div>
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Contact</div>
      <div className="font-medium text-[#18122B] dark:text-[#e2d4ff]">{contact}</div>
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Priority</div>
      <div>
        <span className="bg-[#ed2323] text-white px-3 py-0.5 rounded-full text-xs font-bold">
          {priority}
        </span>
      </div>
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Status</div>
      <div>
        <span className="bg-[#bdbdbd] dark:bg-[#393053] text-[#18122B] dark:text-white px-3 py-0.5 rounded-full text-xs font-semibold">
          {status}
        </span>
      </div>
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Assigned Agent</div>
      <div>
        <select className="border border-[#d3d3d3] dark:border-[#393053] rounded-lg px-2 py-1 text-sm w-full bg-white dark:bg-[#18122B] text-[#18122B] dark:text-[#e2d4ff] focus:outline-none focus:ring-2 focus:ring-[#c4a8ff]">
          <option>{assignedAgent}</option>
        </select>
      </div>
      <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">SLA Time Left</div>
      <div className="text-red-500 dark:text-red-400 font-bold">{slaTimeLeft}</div>
    </div>
  </div>
);
