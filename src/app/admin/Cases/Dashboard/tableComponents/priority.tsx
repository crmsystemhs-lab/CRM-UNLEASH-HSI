import { Badge } from "@/components/ui/badge";
import { supabase } from "../../../../../lib/supabaseClient";
import { useEffect, useState } from "react";

type CaseRow = {
  priority: string;
};

type Props = {
  id: string;
};

export default function Priority({ id }: Props) {
  const [caseData, setCaseData] = useState<CaseRow | null>(null);

  useEffect(() => {
    const fetchCase = async () => {
      const { data, error } = await supabase
        .from("cases")
        .select("priority")
        .eq("case_id", id)
        .single();

      if (!error) setCaseData(data || null);
    };

    fetchCase();
  }, [id]);

  if (!caseData) return <span className="text-xs text-gray-400">Loading...</span>;

  const getBadgeClasses = (priority: string) => {
    const base = "inline-flex items-center justify-center w-[100px] h-[28px] rounded-full text-xs font-semibold select-none";

    switch (priority.toLowerCase()) {
      case "critical":
        return `${base} bg-red-600 text-white border border-red-600`;
      case "high":
        return `${base} bg-orange-500 text-white border border-orange-500`;
      case "medium":
        return `${base} bg-slate-400 text-white border border-slate-400`;
      case "low":
        return `${base} bg-transparent border border-gray-400 text-gray-600 dark:text-gray-300`;
      default:
        return `${base} bg-transparent border border-gray-400 text-gray-600`;
    }
  };

  return (
    <div className="w-max border-none bg-transparent p-0 shadow-none focus:ring-0">
      <div>
        <Badge className={getBadgeClasses(caseData.priority)}>
          {caseData.priority}
        </Badge>
      </div>
    </div>
  );
}