import type { TSubcase } from "../subcase.type";
import SubcaseStatus from "../subcaseStatus";
import SubcaseEmp from "../SubcaseEmp";

type Props = {
  caseDetails: TSubcase | null;
  onRefresh: () => void;
};

export default function SubcaseDetails({ caseDetails, onRefresh }: Props) {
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


  return (
    <div className="col-span-1 bg-[#e6ecf5] dark:bg-[#23243a] rounded-xl shadow-md p-5">
      <h3 className="font-bold text-base mb-4 border-b border-[#c9d4e8] dark:border-[#393053] pb-2 text-[#18122B] dark:text-white">
        Case Details
      </h3>

      <div className="grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Subcase ID</div>
        <div className="font-medium">{caseDetails.subcase_id || "N/A"}</div>
        
        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Case ID</div>
        <div className="font-medium">{caseDetails.case_id || "N/A"}</div>
        
        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Department</div>
        <div className="font-medium">{caseDetails.department || "N/A"}</div>
        
        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Subject</div>
        <div className="font-medium">{caseDetails.subject || "N/A"}</div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Created At</div>
        <div>{formatDate(caseDetails.created_at)}</div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Status</div>
        <div><SubcaseStatus id={caseDetails.subcase_id || "0"} onChanged={onRefresh} /></div>

        <div className="font-semibold text-[#29406a] dark:text-[#c4a8ff]">Assigned Agent</div>
        <div>
          <SubcaseEmp caseId={caseDetails.case_id || "0"} subcaseId={caseDetails.subcase_id || "0"}/>
        </div>
      </div>
    </div>
  );
}