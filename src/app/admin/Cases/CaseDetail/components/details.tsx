import EditSLA from "./editSLA";
import type { TCaseDB } from "../../Dashboard/tableComponents/caseDB.type";
import { supabase } from "@/lib/supabaseClient";
import Customer from "../../Dashboard/tableComponents/customer";
import Priority from "../../Dashboard/tableComponents/priority";
import Status from "../../Dashboard/tableComponents/status";
import AssignedAgent from "../../Dashboard/tableComponents/assignedAgent";
import { useState, useEffect } from "react";

type Props = {
  caseDetails: TCaseDB | null;
  onRefresh: () => void;
};

export default function Details({ caseDetails, onRefresh }: Props) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session?.user) return;

      const { data: admin } = await supabase
        .from("admin_users")
        .select("id")
        .eq("id", session.user.id)
        .maybeSingle();
      setIsAdmin(!!admin);
    };

    initialize();
  }, []);

  if (!caseDetails) return null;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
      date.getDate()
    ).padStart(2, "0")}/${date.getFullYear()} ${String(
      date.getHours()
    ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  };

  const getSlaStatus = (slaDue?: string, status?: string) => {
    if (!slaDue) return { text: "—", color: undefined };

    const now = new Date();
    const due = new Date(slaDue);
    const diffMs = due.getTime() - now.getTime();

    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const diffMinutes = Math.floor((diffMs / (1000 * 60)) % 60);

    let text = "";
    if (diffMs <= 0 && status != "Resolved") {
      text = "SLA Breached";
    } else {
      const parts = [];
      if (diffDays > 0) parts.push(`${diffDays} day${diffDays > 1 ? "s" : ""}`);
      if (diffHours > 0) parts.push(`${diffHours} hr${diffHours > 1 ? "s" : ""}`);
      if (diffMinutes > 0)
        parts.push(`${diffMinutes} min${diffMinutes !== 1 ? "s" : ""}`);
      if (parts.length === 0) parts.push("Less than 1 min");
      text = parts.join(", ") + " left";
    }

    let color: string | undefined = undefined;
    if (diffMs <= 0 && status != "Resolved") color = "red";
    else if (diffDays < 2 && status != "Resolved") color = "orange";
    else color = undefined;

    return { text, color };
  };

  const slaDueFormatted = formatDate(caseDetails.SLA_due);
  const slaStatus = getSlaStatus(caseDetails.SLA_due, caseDetails.status);

  return (
    <div className="col-span-1 bg-[#e6ecf5] dark:bg-[#23243a] rounded-xl shadow-md p-5">
      <h3 className="font-bold text-base mb-4 border-b border-[#c9d4e8] dark:border-[#393053] pb-2 text-[#18122B] dark:text-white">
        Case Details
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-3 text-sm">
        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Customer Name</div>
        <div className="font-medium"><Customer id={caseDetails.customer_id || "N/A"} /></div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Channel</div>
        <div>{caseDetails.intake_channel || "N/A"}</div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Created At</div>
        <div>{formatDate(caseDetails.created_at)}</div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Contact</div>
        <div>{caseDetails.contact || "N/A"}</div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Priority</div>
        <div><Priority id={caseDetails.case_id} /></div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Status</div>
        <div><Status id={caseDetails.case_id} onChanged={onRefresh} /></div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Assigned Agent</div>
        <div>
          <AssignedAgent
            id={caseDetails.assigned_to || "Unassigned"}
            caseId={caseDetails.case_id}
          />
        </div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">SLA Due Date</div>
        <div className="flex gap-1">
          <div style={{ color: slaStatus.color }} className="font-bold">
            {slaDueFormatted} ({slaStatus.text})
          </div>
          {isAdmin && (
            <EditSLA caseDetails={caseDetails} onSuccess={onRefresh} />
          )}
        </div>
      </div>
    </div>
  );
}