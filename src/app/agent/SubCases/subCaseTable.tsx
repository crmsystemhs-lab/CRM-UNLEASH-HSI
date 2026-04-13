import type { TSubcase } from "./subcase.type";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "react-router-dom";
import SubcaseEmp from "./SubcaseEmp"
import { Button } from "@/components/ui/button";
import { useState, useMemo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

type Props = {
  subcaseDetails: TSubcase[];
  pageSize: number;
  loading?: boolean;
};

type SortDirection = "asc" | "desc" | null;

export default function subCaseTable({ subcaseDetails, pageSize, loading }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const PAGE_SIZE = pageSize;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
      date.getDate()
    ).padStart(2, "0")}/${date.getFullYear()} ${String(
      date.getHours()
    ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  };

  const handleSort = (direction: SortDirection) => {
    setSortDirection(direction);
    setCurrentPage(1);
  };

  const sortedSubcases = useMemo(() => {
    if (!sortDirection) return subcaseDetails;
    return [...subcaseDetails].sort((a, b) => {
      const aId = Number(a.subcase_id) || 0;
      const bId = Number(b.subcase_id) || 0;
      return sortDirection === "asc" ? aId - bId : bId - aId;
    });
  }, [subcaseDetails, sortDirection]);

  const totalPages = Math.ceil(sortedSubcases.length / PAGE_SIZE) || 1;
  const paginated = sortedSubcases.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const SortIcon = () => {
    if (!sortDirection) return <ArrowUpDown className="w-3.5 h-3.5 text-white/50 group-hover:text-white/80 transition-colors" />;
    return sortDirection === "asc"
      ? <ArrowUp className="w-3.5 h-3.5 text-white" />
      : <ArrowDown className="w-3.5 h-3.5 text-white" />;
  };

  return (
    <div className="mt-5">
      {/* Horizontal scroll wrapper for mobile */}
      <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-[#393053]">
        <div className="overflow-x-auto">
          <Table className="min-w-[600px] w-full">
            <TableHeader>
              <TableRow className="bg-[#1F427A] dark:bg-[#393053] hover:bg-[#1F427A] dark:hover:bg-[#393053]">
                <TableHead className="text-white font-semibold w-[15%] pl-4 sm:pl-8">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none group">
                        <span>Subcase ID</span>
                        <SortIcon />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[170px]">
                      <DropdownMenuItem
                        onClick={() => handleSort(null)}
                        className={`flex items-center gap-2 cursor-pointer ${!sortDirection ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" /> Default
                        {!sortDirection && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleSort("asc")}
                        className={`flex items-center gap-2 cursor-pointer ${sortDirection === "asc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" /> Lowest to Highest
                        {sortDirection === "asc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleSort("desc")}
                        className={`flex items-center gap-2 cursor-pointer ${sortDirection === "desc" ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold" : ""}`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" /> Highest to Lowest
                        {sortDirection === "desc" && <span className="ml-auto">✓</span>}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableHead>
                <TableHead className="text-white font-semibold w-[27%]">Subject</TableHead>
                <TableHead className="text-white font-semibold w-[15%]">Department</TableHead>
                <TableHead className="text-white font-semibold w-[22%] pl-4 sm:pl-14">Assigned Employee</TableHead>
                <TableHead className="text-white font-semibold text-center rounded-tr-xl w-[20%]">Created At</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-16">Loading...</TableCell>
                </TableRow>
              ) : paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-16 text-gray-400 dark:text-gray-500">
                    No subcases found.
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((c) => (
                  <TableRow key={c.subcase_id} className="bg-white dark:bg-[#1e1f35] hover:bg-gray-50 dark:hover:bg-[#2a2b45]">
                    <TableCell className="pl-4 sm:pl-16 truncate overflow-hidden whitespace-nowrap">
                      <Link
                        to={`${location}/${c.subcase_id}`}
                        className="underline text-blue-600 dark:text-blue-400 hover:text-blue-800"
                      >
                        {c.subcase_id}
                      </Link>
                    </TableCell>
                    <TableCell className="truncate overflow-hidden whitespace-nowrap" title={c.subject}>
                      {c.subject}
                    </TableCell>
                    <TableCell className="truncate overflow-hidden whitespace-nowrap" title={c.department}>
                      {c.department}
                    </TableCell>
                    <TableCell className="truncate overflow-hidden whitespace-nowrap pl-4 sm:pl-8" title={c.assigned_to}>
                      <SubcaseEmp caseId={c.case_id ?? "0"} subcaseId={c.subcase_id ?? "0"} />
                    </TableCell>
                    <TableCell className="text-center whitespace-nowrap" title={c.created_at}>
                      {formatDate(c.created_at)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex items-center justify-between px-1 py-3 mt-4">
        <span className="text-xs text-[#29406a] dark:text-[#c4a8ff]">
          Page {currentPage} of {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="xs"
            className="px-4 py-1 rounded font-semibold text-xs shadow"
            onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size="xs"
            className="px-4 py-1 rounded font-semibold text-xs shadow"
            onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}