import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useEffect, useState, useMemo } from "react";
import { type TCaseDB } from "../tableComponents/caseDB.type";
import AssignedAgent from "../tableComponents/assignedAgent";
import Customer from "../tableComponents/customer";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";

type Props = {
  cases: TCaseDB[];
  location: string;
  filterColumn: string;
  filterValue: string;
  onRefresh: () => void;
  loading?: boolean;
};

type SortKey = "case_id" | "priority" | "status" | null;
type SortDirection = "asc" | "desc" | null;

const PRIORITY_ORDER: Record<string, number> = { Critical: 1, High: 2, Medium: 3, Low: 4 };
const STATUS_ORDER: Record<string, number> = { New: 1, "To Do": 2, "In Progress": 3, Resolved: 4 };
const STATUSES = ["New", "To Do", "In Progress", "Resolved"];

function getPriorityClasses(priority: string) {
  const base = "inline-flex items-center justify-center w-[80px] h-[28px] rounded-full text-xs font-semibold whitespace-nowrap";
  switch (priority?.toLowerCase()) {
    case "critical": return `${base} bg-transparent border border-orange-500 text-orange-600 dark:text-orange-400`;
    case "high":     return `${base} bg-transparent border border-red-500 text-red-600 dark:text-red-400`;
    case "medium":   return `${base} bg-transparent border border-yellow-500 text-yellow-700 dark:text-yellow-400`;
    case "low":      return `${base} bg-transparent border border-gray-400 text-gray-600 dark:text-gray-300`;
    default:         return `${base} bg-transparent border border-gray-400 text-gray-600`;
  }
}

function getStatusClasses(status: string) {
  const base = "inline-flex items-center justify-center w-[100px] h-[28px] rounded-full text-xs font-semibold whitespace-nowrap";
  switch (status?.toLowerCase()) {
    case "new":         return `${base} bg-transparent border border-gray-400 text-gray-600 dark:text-gray-300`;
    case "to do":       return `${base} bg-transparent border border-yellow-500 text-yellow-700 dark:text-yellow-400`;
    case "in progress": return `${base} bg-transparent border border-blue-500 text-blue-700 dark:text-blue-400`;
    case "resolved":    return `${base} bg-[#4a7c59] text-white border border-[#4a7c59]`;
    default:            return `${base} bg-transparent border border-gray-400 text-gray-600`;
  }
}

function InlineStatus({ caseId, status, onRefresh }: { caseId: string; status: string; onRefresh: () => void }) {
  const [current, setCurrent] = useState(status);

  const handleChange = async (newStatus: string) => {
    setCurrent(newStatus);
    const { error } = await supabase.from("cases").update({ status: newStatus }).eq("case_id", caseId);
    if (error) console.error("Failed to update status:", error);
    else onRefresh();
  };

  return (
    <Select value={current} onValueChange={handleChange}>
      <SelectTrigger className="w-max border-none bg-transparent p-0 shadow-none focus:ring-0 [&>svg]:hidden">
        <div className="flex items-center gap-1">
          <span className={getStatusClasses(current)}>{current}</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400 shrink-0" />
        </div>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              <span className={getStatusClasses(s)}>{s}</span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export default function CaseTable({ cases, filterColumn, filterValue, location, onRefresh, loading }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const PAGE_SIZE = 5;

  useEffect(() => { setCurrentPage(1); }, [cases]);

  const handleSort = (key: SortKey, direction: SortDirection) => { setSortKey(key); setSortDirection(direction); setCurrentPage(1); };
  const handleDefault = () => { setSortKey(null); setSortDirection(null); setCurrentPage(1); };

  const filteredCases = useMemo(() => {
    if (!filterColumn || !filterValue) return cases;
    return cases.filter((c) => {
      switch (filterColumn) {
        case "Priority": return c.priority === filterValue;
        case "Status":   return c.status === filterValue;
        case "Contact":  return c.contact === filterValue;
        default:         return true;
      }
    });
  }, [cases, filterColumn, filterValue]);

  const sortedCases = useMemo(() => {
    if (!sortKey || !sortDirection) return filteredCases;
    return [...filteredCases].sort((a, b) => {
      let aVal: number, bVal: number;
      if (sortKey === "case_id") { aVal = Number(a.case_id) || 0; bVal = Number(b.case_id) || 0; }
      else if (sortKey === "priority") { aVal = PRIORITY_ORDER[a.priority] ?? 99; bVal = PRIORITY_ORDER[b.priority] ?? 99; }
      else { aVal = STATUS_ORDER[a.status] ?? 99; bVal = STATUS_ORDER[b.status] ?? 99; }
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [filteredCases, sortKey, sortDirection]);

  const displayedCases = useMemo(() => sortedCases.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE), [sortedCases, currentPage]);
  const totalPages = Math.ceil(sortedCases.length / PAGE_SIZE) || 1;

  const SortIcon = ({ colKey }: { colKey: SortKey }) => {
    if (sortKey !== colKey) return <ArrowUpDown className="w-3.5 h-3.5 text-white/50 group-hover:text-white/80 transition-colors" />;
    return sortDirection === "asc" ? <ArrowUp className="w-3.5 h-3.5 text-white" /> : <ArrowDown className="w-3.5 h-3.5 text-white" />;
  };

  return (
    <div className="mt-5">
      <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-[#393053]">
        <div className="overflow-x-auto">
          <Table className="min-w-[900px] w-full">
            <TableHeader>
              <TableRow className="bg-[#1F427A] dark:bg-[#393053] hover:bg-[#1F427A] dark:hover:bg-[#393053]">
                <TableHead className="text-white font-semibold rounded-tl-xl w-[8%]">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none group">
                        <span>Case ID</span><SortIcon colKey="case_id" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[170px]">
                      <DropdownMenuItem onClick={handleDefault} className={`flex items-center gap-2 cursor-pointer ${sortKey === null ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowUpDown className="w-3.5 h-3.5" /> Default {sortKey === null && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSort("case_id", "asc")} className={`flex items-center gap-2 cursor-pointer ${sortKey === "case_id" && sortDirection === "asc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowUp className="w-3.5 h-3.5" /> Lowest to Highest {sortKey === "case_id" && sortDirection === "asc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSort("case_id", "desc")} className={`flex items-center gap-2 cursor-pointer ${sortKey === "case_id" && sortDirection === "desc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowDown className="w-3.5 h-3.5" /> Highest to Lowest {sortKey === "case_id" && sortDirection === "desc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableHead>
                <TableHead className="text-white font-semibold w-[14%] pl-4">Customer</TableHead>
                <TableHead className="text-white font-semibold w-[13%]">Subject</TableHead>
                <TableHead className="text-white font-semibold w-[10%]">Channel</TableHead>
                <TableHead className="text-white font-semibold w-[12%]">Contact</TableHead>
                <TableHead className="text-white font-semibold text-center w-[10%]">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center justify-center gap-2 hover:opacity-80 transition-opacity focus:outline-none group w-full">
                        <span>Priority</span><SortIcon colKey="priority" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[170px]">
                      <DropdownMenuItem onClick={handleDefault} className={`flex items-center gap-2 cursor-pointer ${sortKey === null ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowUpDown className="w-3.5 h-3.5" /> Default {sortKey === null && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSort("priority", "asc")} className={`flex items-center gap-2 cursor-pointer ${sortKey === "priority" && sortDirection === "asc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowUp className="w-3.5 h-3.5" /> Critical to Low {sortKey === "priority" && sortDirection === "asc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSort("priority", "desc")} className={`flex items-center gap-2 cursor-pointer ${sortKey === "priority" && sortDirection === "desc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowDown className="w-3.5 h-3.5" /> Low to Critical {sortKey === "priority" && sortDirection === "desc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableHead>
                <TableHead className="text-white font-semibold text-center w-[12%]">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center justify-center gap-2 hover:opacity-80 transition-opacity focus:outline-none group w-full">
                        <span>Status</span><SortIcon colKey="status" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[180px]">
                      <DropdownMenuItem onClick={handleDefault} className={`flex items-center gap-2 cursor-pointer ${sortKey === null ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowUpDown className="w-3.5 h-3.5" /> Default {sortKey === null && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSort("status", "asc")} className={`flex items-center gap-2 cursor-pointer ${sortKey === "status" && sortDirection === "asc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowUp className="w-3.5 h-3.5" /> New to Resolved {sortKey === "status" && sortDirection === "asc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleSort("status", "desc")} className={`flex items-center gap-2 cursor-pointer ${sortKey === "status" && sortDirection === "desc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}>
                        <ArrowDown className="w-3.5 h-3.5" /> Resolved to New {sortKey === "status" && sortDirection === "desc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableHead>
                <TableHead className="text-white font-semibold text-center rounded-tr-xl w-[13%]">Assigned Agent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={8} className="text-center py-16">Loading...</TableCell></TableRow>
              ) : displayedCases.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={8} className="text-center py-16 text-gray-400 dark:text-gray-500">No cases found.</TableCell>
                </TableRow>
              ) : (
                displayedCases.map((c) => (
                  <TableRow key={c.case_id} className="bg-white dark:bg-[#1e1f35] hover:bg-gray-50 dark:hover:bg-[#2e2f47]">
                    <TableCell className="text-center">
                      <Link to={`${location}/${c.case_id}`} className="underline text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                        {c.case_id}
                      </Link>
                    </TableCell>
                    <TableCell className="truncate max-w-0 pl-4"><Customer id={c.customer_id} /></TableCell>
                    <TableCell className="truncate max-w-0" title={c.subject}>{c.subject}</TableCell>
                    <TableCell className="truncate max-w-0">{c.intake_channel}</TableCell>
                    <TableCell className="truncate max-w-0">{c.contact}</TableCell>
                    <TableCell className="text-center">
                      <span className={getPriorityClasses(c.priority)}>{c.priority}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <InlineStatus caseId={c.case_id} status={c.status} onRefresh={onRefresh} />
                    </TableCell>
                    <TableCell className="text-center">
                      <AssignedAgent id={c.assigned_to} caseId={c.case_id} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-between px-1 py-3 mt-4">
        <span className="text-xs text-[#29406a] dark:text-[#c4a8ff]">Page {currentPage} of {totalPages}</span>
        <div className="flex gap-2">
          <Button variant="secondary" size="xs" className="px-4 py-1 rounded font-semibold text-xs shadow" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>Previous</Button>
          <Button variant="secondary" size="xs" className="px-4 py-1 rounded font-semibold text-xs shadow" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>Next</Button>
        </div>
      </div>
    </div>
  );
}