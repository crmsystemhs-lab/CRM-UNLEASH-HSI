import { ScrollArea } from "@/components/ui/scroll-area";
import type { TCaseDB } from "../../Dashboard/tableComponents/caseDB.type";
import type { TCaseLog } from "../CaseAuditLog.type";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";

type Props = {
  caseDetails: TCaseDB | null;
  events: TCaseLog[];
};

export default function CaseTrail({ events, caseDetails }: Props) {
  const [assigneeNames, setAssigneeNames] = useState<Record<string, string>>({});

  const formatDate = (dateString?: string) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
      date.getDate()
    ).padStart(2, "0")}/${date.getFullYear()} ${String(
      date.getHours()
    ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  };

  const getEmployeeName = async (emp_id: string) => {
    const { data } = await supabase
      .from("employee")
      .select("name")
      .eq("emp_id", emp_id)
      .single();

    return data?.name;
  };

  useEffect(() => {
    const fetchNames = async () => {
      const names: Record<string, string> = {};

      for (const event of events) {
        if (event.field_name === "assigned_to") {
          if (event.old_value && !names[event.old_value]) {
            const name = await getEmployeeName(event.old_value);
            if (name) names[event.old_value] = name;
          }

          if (event.new_value && !names[event.new_value]) {
            const name = await getEmployeeName(event.new_value);
            if (name) names[event.new_value] = name;
          }
        }
      }

      setAssigneeNames(names);
    };

    fetchNames();
  }, [events]);

  return (
    <div className="mt-4 gap-4">
      <div className="col-span-1 bg-[#e6ecf5] dark:bg-[#23243a] rounded-xl shadow-md p-5">
        <h3 className="font-bold text-base mb-4 border-b border-[#c9d4e8] dark:border-[#393053] pb-2 text-[#18122B] dark:text-white">
          Status Log
        </h3>

        <ScrollArea className="text-xs h-[300px] text-[#18122B] dark:text-[#e2d4ff] space-y-4">
          {events.map((event, index) => {
            let oldValue = event.old_value ?? "—";
            let newValue = event.new_value ?? "—";

            if (event.field_name === "assigned_to") {
              oldValue = assigneeNames[event.old_value ?? ""] ?? "—";
              newValue = assigneeNames[event.new_value ?? ""] ?? "—";
            }

            return (
              <div key={index} className="flex gap-3">
                <div className="mt-1 w-2 h-2 rounded-full bg-[#c4a8ff] shrink-0" />

                {event.field_name === "priority" ? (
                  <div>
                    <span className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">
                      Priority
                    </span>{" "}
                    was changed from{" "}
                    <span className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">
                      {oldValue}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">
                      {newValue}
                    </span>{" "}
                    due to SLA escalation.
                    <br />
                    <span className="text-[#9d8fc4]">
                      {formatDate(event.changed_at)}
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">
                      {event.changed_by ?? "Unknown User"}
                    </span>{" "}
                    changed {event.field_name ?? "field"} from{" "}
                    <span className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">
                      {oldValue}
                    </span>{" "}
                    to{" "}
                    <span className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">
                      {newValue}
                    </span>
                    <br />
                    <span className="text-[#9d8fc4]">
                      {formatDate(event.changed_at)}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex gap-3">
            <div className="mt-1 w-2 h-2 rounded-full bg-green-400 shrink-0" />
            <div>
              The case has been created
              <br />
              <span className="text-[#9d8fc4]">
                {formatDate(caseDetails?.created_at)}
              </span>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}