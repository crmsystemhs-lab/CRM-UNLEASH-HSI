"use client"

import { useState, useEffect, useMemo } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import Navbar from "../adminNavBar/adminNavBar"
import { AgentsHeader } from "@/components/ui/AgentsHeader"
import { AddUserModal } from "./ManageUsersComponents/AddUserModals"
import { AgentsStatCards } from "./ManageUsersComponents/UsersStatsCard"
import { UsersFilter } from "./ManageUsersComponents/UsersFilter"
import { supabase } from "@/lib/supabaseClient"
import AgentsPage from "./ManageUsersComponents/UsersPage"
import type { Employee, SubcaseEmployee } from "./ManageUsersComponents/type"
import Search from "@/components/Search"

const NAV_ROUTES: Record<string, string> = {
  dashboard: "/dashboard",
  agents: "/agents",
  "customer": "/customer",
  cases: "/cases",
  "sla-escalation": "/sla-escalation",
}

const ROUTE_TO_KEY: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(NAV_ROUTES).map(([key, route]) => [route, key])
  ),
  "/admin-profile": "admin-profile",
}

async function fetchAgents(): Promise<Employee[]> {
  const { data, error } = await supabase.from("employee").select("*")
  if (error) throw error
  return (data as Employee[]) || []
}

async function fetchSubcaseEmployees(): Promise<SubcaseEmployee[]> {
  const { data, error } = await supabase.from("subcase_employee").select("*")
  if (error) throw error
  return (data as SubcaseEmployee[]) || []
}

export default function ManageUsers() {
  const navigate = useNavigate()
  const location = useLocation()
  const activePage = ROUTE_TO_KEY[location.pathname] ?? "agents"

  const handleNavigate = (key: string) => {
    const route = NAV_ROUTES[key]
    if (route) navigate(route)
  }

  const [users, setUsers] = useState<Employee[]>([])
  const [subcaseEmployees, setSubcaseEmployees] = useState<SubcaseEmployee[]>([])
  const [searchResults, setSearchResults] = useState<Employee[]>([])
  const [searchEmployeeResults, setSearchEmployeeResults] = useState<SubcaseEmployee[]>([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | "default">("default")

  const loadAll = async () => {
    setLoading(true)
    try {
      const [agentData, empData] = await Promise.all([fetchAgents(), fetchSubcaseEmployees()])
      setUsers(agentData)
      setSearchResults(agentData)
      setSubcaseEmployees(empData)
      setSearchEmployeeResults(empData)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  useEffect(() => { loadAll() }, [])

  const handleUserAdded = async () => { await loadAll() }

  const handleToggleStatus = async (emp_id: string, newStatus: boolean) => {
    const { error } = await supabase.from("employee").update({ status: newStatus }).eq("emp_id", emp_id)
    if (error) { console.error("Error updating status:", error.message); alert("Failed to update status."); return }
    setUsers(prev => prev.map(u => u.emp_id === emp_id ? { ...u, status: newStatus } : u))
    setSearchResults(prev => prev.map(u => u.emp_id === emp_id ? { ...u, status: newStatus } : u))
  }

  const handleToggleEmployeeStatus = async (subcase_emp_id: string, newStatus: boolean) => {
    const { error } = await supabase.from("subcase_employee").update({ status: newStatus }).eq("subcase_emp_id", subcase_emp_id)
    if (error) { console.error("Error updating status:", error.message); alert("Failed to update status."); return }
    setSubcaseEmployees(prev => prev.map(e => e.subcase_emp_id === subcase_emp_id ? { ...e, status: newStatus } : e))
    setSearchEmployeeResults(prev => prev.map(e => e.subcase_emp_id === subcase_emp_id ? { ...e, status: newStatus } : e))
  }

  const handleUserUpdated = (updated: Employee) => {
    setUsers(prev => prev.map(u => u.emp_id === updated.emp_id ? updated : u))
    setSearchResults(prev => prev.map(u => u.emp_id === updated.emp_id ? updated : u))
  }

  const handleUserDeleted = (emp_id: string) => {
    setUsers(prev => prev.filter(u => u.emp_id !== emp_id))
    setSearchResults(prev => prev.filter(u => u.emp_id !== emp_id))
  }

  const handleEmployeeDeleted = (subcase_emp_id: string) => {
    setSubcaseEmployees(prev => prev.filter(e => e.subcase_emp_id !== subcase_emp_id))
    setSearchEmployeeResults(prev => prev.filter(e => e.subcase_emp_id !== subcase_emp_id))
  }

  const handleResetAll = () => {
    setDepartmentFilter("all")
    setStatusFilter("all")
    setSortOrder("default")
  }

  const filteredUsers = useMemo(() => {
    let result = searchResults
    result = result.filter(user => {
      const matchesDept = departmentFilter === "all" || user.department.toLowerCase() === departmentFilter.toLowerCase()
      const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? user.status === true : user.status === false)
      return matchesDept && matchesStatus
    })
    if (sortOrder === "asc") result = [...result].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
    else if (sortOrder === "desc") result = [...result].sort((a, b) => b.name.toLowerCase().localeCompare(a.name.toLowerCase()))
    return result
  }, [searchResults, departmentFilter, statusFilter, sortOrder])

  const filteredEmployees = useMemo(() => {
    let result = searchEmployeeResults
    result = result.filter(emp => {
      const matchesDept = departmentFilter === "all" || emp.department.toLowerCase() === departmentFilter.toLowerCase()
      const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? emp.status === true : emp.status === false)
      return matchesDept && matchesStatus
    })
    if (sortOrder === "asc") result = [...result].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
    else if (sortOrder === "desc") result = [...result].sort((a, b) => b.name.toLowerCase().localeCompare(a.name.toLowerCase()))
    return result
  }, [searchEmployeeResults, departmentFilter, statusFilter, sortOrder])

  return (
    <div
      className="min-h-screen bg-[#EEF2F7] text-[#18122B] dark:bg-[#18122B] dark:text-white transition-colors duration-300"
      style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}
    >
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        adminName="Admin"
        onProfileClick={() => navigate("/admin-profile")}
      />

      <AgentsHeader onAddUser={() => setIsModalOpen(true)} />

      <div className="mx-auto px-8 pb-8">
        <AgentsStatCards users={users} employees={subcaseEmployees} />

        <UsersFilter
          users={users}
          employees={subcaseEmployees}
          departmentFilter={departmentFilter}
          statusFilter={statusFilter}
          onDepartmentChange={setDepartmentFilter}
          onStatusChange={setStatusFilter}
          onSortChange={setSortOrder}
          onResetAll={handleResetAll}
          searchNode={
            <Search
              data={users}
              onSearch={setSearchResults}
              searchKeys={["name", "department", "role"]}
              placeholder="Search Name, Role, Department..."
              className="w-full"
            />
          }
        />

        <AgentsPage
          key={`${departmentFilter}-${statusFilter}-${sortOrder}`}
          users={filteredUsers}
          employees={filteredEmployees}
          loading={loading}
          onToggleStatus={handleToggleStatus}
          onToggleEmployeeStatus={handleToggleEmployeeStatus}
          onUserUpdated={handleUserUpdated}
          onUserDeleted={handleUserDeleted}
          onEmployeeDeleted={handleEmployeeDeleted}
        />
      </div>

      <AddUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUserAdded={handleUserAdded}
      />
    </div>
  )
}