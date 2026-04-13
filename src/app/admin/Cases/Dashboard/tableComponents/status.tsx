import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "../../../../../lib/supabaseClient";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

type CaseRow = {
  status: string;
};

type Props = {
  id: string;
  onChanged: () => void;
};

export default function StatusSelect({ id, onChanged }: Props) {
  const [caseData, setCaseData] = useState<CaseRow | null>(null);

  const statuses = ["New", "To Do", "In Progress", "Resolved"];

  useEffect(() => {
    const fetchCase = async () => {
      const { data, error } = await supabase
        .from("cases")
        .select("status")
        .eq("case_id", id)
        .single();

      if (!error) setCaseData(data || null);
    };

    fetchCase();
  }, [id]);

  const handleChange = async (newStatus: string) => {
    setCaseData({ status: newStatus });

    const { error } = await supabase
      .from("cases")
      .update({ status: newStatus })
      .eq("case_id", id);

    if (error) console.error("Failed to update status:", error);
    onChanged();
  };

  if (!caseData) return <span className="text-xs text-gray-400">Loading...</span>;

  const getBadgeClasses = (status: string) => {
    const base = "inline-flex items-center justify-center w-[100px] h-[28px] rounded-full text-xs font-semibold select-none";

    switch (status.toLowerCase()) {
      case "new":
        return `${base} bg-transparent border border-gray-400 text-gray-600 dark:text-gray-300`;
      case "to do":
        return `${base} bg-transparent border border-yellow-500 text-yellow-700 dark:text-yellow-400`;
      case "in progress":
        return `${base} bg-transparent border border-blue-500 text-blue-700 dark:text-blue-400`;
      case "resolved":
        return `${base} bg-[#4a7c59] text-white border border-[#4a7c59]`;
      default:
        return `${base} bg-transparent border border-gray-400 text-gray-600`;
    }
  };

  return (
    <Select value={caseData.status} onValueChange={handleChange}>
      <SelectTrigger
        className="w-max border-none bg-transparent p-0 shadow-none focus:ring-0 gap-1 [&>svg]:hidden"
      >
        <div className="flex items-center gap-1">
          <SelectValue placeholder="Select Status" asChild>
            <Badge className={getBadgeClasses(caseData.status)}>
              {caseData.status}
            </Badge>
          </SelectValue>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
        </div>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {statuses.map((status) => (
            <SelectItem key={status} value={status}>
              <Badge className={getBadgeClasses(status)}>
                {status}
              </Badge>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}