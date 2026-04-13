import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type TCaseDB } from "../tableComponents/caseDB.type";

type Props = {
  cases: TCaseDB[];
  priorityFilter: string;
  statusFilter: string;
  onPriorityChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClearFilter: () => void;
};

export default function Filter({
  priorityFilter,
  statusFilter,
  onPriorityChange,
  onStatusChange,
  onClearFilter,
}: Props) {
  const priorityValues = ["Low", "Medium", "High", "Critical"];
  const statusValues = ["New", "To Do", "In Progress", "Resolved"];
  const isActive = priorityFilter !== "all" || statusFilter !== "all";

  return (
    <div className="w-full flex flex-wrap items-center justify-end gap-2 sm:gap-3">
      {isActive && (
        <button
          onClick={onClearFilter}
          className="text-sm text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors whitespace-nowrap"
        >
          Clear Filter
        </button>
      )}

      <Select value={priorityFilter} onValueChange={onPriorityChange}>
        <SelectTrigger className="w-full sm:w-44 bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white border rounded-lg">
          <SelectValue placeholder="All Priorities" />
        </SelectTrigger>
        <SelectContent className="bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white">
          <SelectItem value="all">All Priorities</SelectItem>
          {priorityValues.map((p) => (
            <SelectItem key={p} value={p.toLowerCase()}>{p}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={statusFilter} onValueChange={onStatusChange}>
        <SelectTrigger className="w-full sm:w-44 bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white border rounded-lg">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent className="bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white">
          <SelectItem value="all">All Statuses</SelectItem>
          {statusValues.map((s) => (
            <SelectItem key={s} value={s.toLowerCase()}>{s}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}