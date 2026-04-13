"use client"

import { useState, useMemo, useEffect } from "react"
import { AgentsTables } from "./AgentsTables"
import { Button } from "@/components/ui/button"
import type { Employee, SubcaseEmployee } from "./type"

type SortField = "name" | "department" | null
type SortDirection = "asc" | "desc"

interface AgentsPageProps {
  users: Employee[]
  employees: SubcaseEmployee[]
  loading: boolean
  onToggleStatus: (emp_id: string, newStatus: boolean) => void
  onToggleEmployeeStatus: (subcase_emp_id: string, newStatus: boolean) => void
  onUserUpdated: (updated: Employee) => void
  onUserDeleted: (emp_id: string) => void
  onEmployeeDeleted: (subcase_emp_id: string) => void
}

const ITEMS_PER_PAGE = 5

export default function AgentsPage({
  users,
  employees,
  loading,
  onToggleStatus,
  onToggleEmployeeStatus,
  onUserUpdated,
  onUserDeleted,
  onEmployeeDeleted,
}: AgentsPageProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

  useEffect(() => {
    setCurrentPage(1)
  }, [users, employees])

  const handleSort = (field: SortField, direction: SortDirection) => {
    setSortField(field)
    setSortDirection(direction)
    setCurrentPage(1)
  }

  const sortedUsers = useMemo(() => {
    if (!sortField) return users
    return [...users].sort((a, b) => {
      const valA = a[sortField].toLowerCase()
      const valB = b[sortField].toLowerCase()
      if (valA < valB) return sortDirection === "asc" ? -1 : 1
      if (valA > valB) return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }, [users, sortField, sortDirection])

  const sortedEmployees = useMemo(() => {
    if (!sortField) return employees
    return [...employees].sort((a, b) => {
      const valA = a[sortField].toLowerCase()
      const valB = b[sortField].toLowerCase()
      if (valA < valB) return sortDirection === "asc" ? -1 : 1
      if (valA > valB) return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }, [employees, sortField, sortDirection])

  // Paginate combined total
  const totalItems = sortedUsers.length + sortedEmployees.length
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE) || 1
  const safePage = Math.min(currentPage, totalPages)

  const startIndex = (safePage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE

  // Slice from combined list
  const allItems = [
    ...sortedUsers.map(u => ({ type: "agent" as const, data: u })),
    ...sortedEmployees.map(e => ({ type: "employee" as const, data: e })),
  ]
  const pageItems = allItems.slice(startIndex, endIndex)

  const currentUsers = pageItems.filter(i => i.type === "agent").map(i => i.data as Employee)
  const currentEmployees = pageItems.filter(i => i.type === "employee").map(i => i.data as SubcaseEmployee)

  return (
    <div>
      <div className="rounded-xl overflow-hidden shadow-sm bg-white dark:bg-[#1e1e2e]">
        <AgentsTables
          users={currentUsers}
          employees={currentEmployees}
          loading={loading}
          onToggleStatus={onToggleStatus}
          onToggleEmployeeStatus={onToggleEmployeeStatus}
          onUserUpdated={onUserUpdated}
          onUserDeleted={onUserDeleted}
          onEmployeeDeleted={onEmployeeDeleted}
          sortField={sortField}
          sortDirection={sortDirection}
          onSort={handleSort}
        />
      </div>

      <div className="flex items-center justify-between px-1 py-3 mt-4">
        <span className="text-xs text-[#29406a] dark:text-[#c4a8ff]">
          Page {safePage} of {totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="xs"
            className="px-4 py-1 rounded font-semibold text-xs shadow"
            onClick={() => setCurrentPage(prev => prev - 1)}
            disabled={safePage === 1}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            size="xs"
            className="px-4 py-1 rounded font-semibold text-xs shadow"
            onClick={() => setCurrentPage(prev => prev + 1)}
            disabled={safePage === totalPages}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}