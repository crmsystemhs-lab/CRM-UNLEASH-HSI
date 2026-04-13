"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Employee, SubcaseEmployee } from "./type"

interface AgentsFilterProps {
  searchNode?: React.ReactNode
  users: Employee[]
  employees?: SubcaseEmployee[]
  departmentFilter: string
  statusFilter: string
  onDepartmentChange: (value: string) => void
  onStatusChange: (value: string) => void
  onSortChange: (sort: "asc" | "desc" | "default") => void
  onResetAll: () => void
}

export function AgentsFilter({
  searchNode,
  users,
  employees = [],
  departmentFilter,
  statusFilter,
  onDepartmentChange,
  onStatusChange,
  onResetAll,
}: AgentsFilterProps) {
  const departments = Array.from(
    new Set([
      ...users.map(u => u.department),
      ...employees.map(e => e.department),
    ])
  ).filter(Boolean)

  const isFilterActive = departmentFilter !== "all" || statusFilter !== "all"

  return (
    <div className="w-full flex flex-col gap-3 pb-6 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="w-full sm:w-72 shrink-0">
        {searchNode}
      </div>

      {/* Clear Filter + Dropdowns */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {isFilterActive && (
          <button
            onClick={onResetAll}
            className="text-sm text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors whitespace-nowrap"
          >
            Clear Filter
          </button>
        )}

        <Select value={departmentFilter} onValueChange={onDepartmentChange}>
          <SelectTrigger className="w-full sm:w-48 bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white border rounded-lg">
            <SelectValue placeholder="All Departments" />
          </SelectTrigger>
          <SelectContent className="bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white">
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map(dept => (
              <SelectItem key={dept} value={dept.toLowerCase()}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full sm:w-40 bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white border rounded-lg">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent className="bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}