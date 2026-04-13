"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { SquarePen, Trash2, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"
import type { Employee, SubcaseEmployee } from "./type"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type SortField = "name" | "department" | null
type SortDirection = "asc" | "desc"

interface AgentsTableProps {
  users: Employee[]
  employees: SubcaseEmployee[]
  loading: boolean
  onToggleStatus: (emp_id: string, newStatus: boolean) => void
  onToggleEmployeeStatus: (subcase_emp_id: string, newStatus: boolean) => void
  onUserUpdated: (updated: Employee) => void
  onUserDeleted: (emp_id: string) => void
  onEmployeeDeleted: (subcase_emp_id: string) => void
  sortField: SortField
  sortDirection: SortDirection
  onSort: (field: SortField, direction: SortDirection) => void
}

// ─── Confirm Status Modal ───────────────────────────────────────────────────

function ConfirmStatusModal({
  name,
  status,
  onConfirm,
  onCancel,
}: {
  name: string
  status: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const nextStatus = !status
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-[#1e1e2e] text-[#18122B] dark:text-white p-6 rounded-xl w-[380px] shadow-xl">
        <h2 className="text-lg font-semibold mb-2">Confirm Status Change</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          Are you sure you want to set{" "}
          <span className="font-semibold text-gray-700 dark:text-gray-200">{name}</span> as{" "}
          <span className={nextStatus ? "text-emerald-600 font-semibold" : "text-red-500 font-semibold"}>
            {nextStatus ? "Active" : "Inactive"}
          </span>?
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onCancel} className="px-5 dark:border-[#393053] dark:text-white dark:hover:bg-[#2e2f47]">Cancel</Button>
          <Button onClick={onConfirm} className={nextStatus ? "bg-emerald-700 hover:bg-emerald-800 px-5" : "bg-red-600 hover:bg-red-700 px-5"}>
            Confirm
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Confirm Delete Modal ───────────────────────────────────────────────────

function ConfirmDeleteModal({
  name,
  onConfirm,
  onCancel,
  deleting,
}: {
  name: string
  onConfirm: () => void
  onCancel: () => void
  deleting: boolean
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-[#1e1e2e] text-[#18122B] dark:text-white p-6 rounded-xl w-[380px] shadow-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-lg font-semibold">Delete User</h2>
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-gray-700 dark:text-gray-200">{name}</span>?
          This action <span className="text-red-600 dark:text-red-400 font-semibold">cannot be undone</span>.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onCancel} className="px-5 dark:border-[#393053] dark:text-white dark:hover:bg-[#2e2f47]" disabled={deleting}>Cancel</Button>
          <Button onClick={onConfirm} className="bg-red-600 hover:bg-red-700 px-5" disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Edit Modal (Agent) ─────────────────────────────────────────────────────

function EditAgentModal({ user, onClose, onSaved }: { user: Employee; onClose: () => void; onSaved: (updated: Employee) => void }) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [role, setRole] = useState(user.role)
  const [department, setDepartment] = useState(user.department)
  const [saving, setSaving] = useState(false)

  const rolesList = ["Agent", "Employee"]
  const departments = ["Finance", "Tech Support", "Operations", "Customer Support"]

  const logEdit = async (updatedName: string, updatedEmail: string) => {
    const changed: string[] = []
    if (updatedName !== user.name) changed.push(`Name: "${user.name}" → "${updatedName}"`)
    if (updatedEmail !== user.email) changed.push(`Email: "${user.email}" → "${updatedEmail}"`)
    if (role !== user.role) changed.push(`Role: "${user.role}" → "${role}"`)
    if (department !== user.department) changed.push(`Department: "${user.department}" → "${department}"`)
    await supabase.from("user_audit_logs").insert({
      action: "edited",
      user_name: updatedName,
      user_email: updatedEmail,
      changes: changed.length ? changed.join(", ") : "No changes",
      changed_at: new Date().toISOString(),
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const emailChanged = email !== user.email

    if (emailChanged) {
      const { error: rpcError } = await supabase.rpc("update_auth_email", { old_email: user.email, new_email: email })
      if (rpcError) { alert("Error updating email: " + rpcError.message); setSaving(false); return }
    }

    const { error } = await supabase
      .from("employee")
      .update(emailChanged ? { name, email, role, department } : { name, role, department })
      .eq("emp_id", user.emp_id)

    if (error) { alert("Error updating user: " + error.message) }
    else { await logEdit(name, email); onSaved({ ...user, name, email, role, department }); onClose() }
    setSaving(false)
  }

  const inputClass = "border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 p-2 rounded outline-none focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff] w-full"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white dark:bg-[#1e1e2e] text-[#18122B] dark:text-white p-6 rounded-xl w-full max-w-[400px] relative shadow-xl">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xl font-bold">✕</button>
        <h2 className="text-xl font-semibold mb-4">Edit Agent</h2>
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <input className={inputClass} placeholder="Name" required value={name} onChange={e => setName(e.target.value)} />
          <div className="flex flex-col gap-1">
            <input className={inputClass} placeholder="Email" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
            <p className="text-[11px] text-gray-400 dark:text-gray-500 px-1">Changing email will also update agent login credentials.</p>
          </div>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white rounded p-2 w-full focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff]">
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white border border-gray-300 dark:border-[#393053]">
              {rolesList.map(r => <SelectItem key={r} value={r} className="hover:bg-gray-100 dark:hover:bg-[#393053]">{r}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white rounded p-2 w-full focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff]">
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white border border-gray-300 dark:border-[#393053]">
              {departments.map(d => <SelectItem key={d} value={d} className="hover:bg-gray-100 dark:hover:bg-[#393053]">{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex gap-2 mt-2">
            <Button type="button" variant="outline" className="flex-1 dark:border-[#393053] dark:text-white dark:hover:bg-[#2e2f47]" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1 bg-[#1F427A] hover:bg-[#17336A] dark:bg-[#29406a] dark:hover:bg-[#1a294a]">{saving ? "Saving..." : "Save Changes"}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Edit Modal (Employee) ──────────────────────────────────────────────────

function EditEmployeeModal({ user, onClose, onSaved }: { user: SubcaseEmployee; onClose: () => void; onSaved: (updated: SubcaseEmployee) => void }) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [department, setDepartment] = useState(user.department)
  const [saving, setSaving] = useState(false)

  const departments = ["Finance", "Tech Support", "Operations", "Customer Support"]

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { error } = await supabase
      .from("subcase_employee")
      .update({ name, email, department })
      .eq("subcase_emp_id", user.subcase_emp_id)

    if (error) { alert("Error updating employee: " + error.message) }
    else { onSaved({ ...user, name, email, department }); onClose() }
    setSaving(false)
  }

  const inputClass = "border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 p-2 rounded outline-none focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff] w-full"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white dark:bg-[#1e1e2e] text-[#18122B] dark:text-white p-6 rounded-xl w-full max-w-[400px] relative shadow-xl">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-white text-xl font-bold">✕</button>
        <h2 className="text-xl font-semibold mb-4">Edit Employee</h2>
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <input className={inputClass} placeholder="Name" required value={name} onChange={e => setName(e.target.value)} />
          <input className={inputClass} placeholder="Email" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger className="border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white rounded p-2 w-full focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff]">
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white border border-gray-300 dark:border-[#393053]">
              {departments.map(d => <SelectItem key={d} value={d} className="hover:bg-gray-100 dark:hover:bg-[#393053]">{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex gap-2 mt-2">
            <Button type="button" variant="outline" className="flex-1 dark:border-[#393053] dark:text-white dark:hover:bg-[#2e2f47]" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1 bg-[#1F427A] hover:bg-[#17336A] dark:bg-[#29406a] dark:hover:bg-[#1a294a]">{saving ? "Saving..." : "Save Changes"}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Sortable Header ────────────────────────────────────────────────────────

function SortableHeader({ label, field, sortField, sortDirection, onSort }: {
  label: string
  field: SortField
  sortField: SortField
  sortDirection: SortDirection
  onSort: (field: SortField, direction: SortDirection) => void
}) {
  const isActive = sortField === field
  const SortIcon = isActive ? (sortDirection === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1.5 font-semibold text-white hover:text-white/80 transition-colors focus:outline-none group">
          {label}
          <SortIcon className={`h-3.5 w-3.5 transition-opacity ${isActive ? "opacity-100" : "opacity-60 group-hover:opacity-100"}`} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="bg-white dark:bg-[#23243a] border border-gray-200 dark:border-[#393053] text-[#18122B] dark:text-white shadow-lg min-w-[150px]">
        <DropdownMenuItem onClick={() => onSort(null, "asc")} className={`flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#393053] ${!isActive ? "font-semibold text-[#1F427A] dark:text-[#c4a8ff]" : ""}`}>
          <ArrowUpDown className="h-3.5 w-3.5" /> Default {!isActive && <span className="ml-auto text-[#1F427A] dark:text-[#c4a8ff]">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSort(field, "asc")} className={`flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#393053] ${isActive && sortDirection === "asc" ? "font-semibold text-[#1F427A] dark:text-[#c4a8ff]" : ""}`}>
          <ArrowUp className="h-3.5 w-3.5" /> A → Z {isActive && sortDirection === "asc" && <span className="ml-auto text-[#1F427A] dark:text-[#c4a8ff]">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onSort(field, "desc")} className={`flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#393053] ${isActive && sortDirection === "desc" ? "font-semibold text-[#1F427A] dark:text-[#c4a8ff]" : ""}`}>
          <ArrowDown className="h-3.5 w-3.5" /> Z → A {isActive && sortDirection === "desc" && <span className="ml-auto text-[#1F427A] dark:text-[#c4a8ff]">✓</span>}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// ─── Agent Row ──────────────────────────────────────────────────────────────

function AgentRow({ user, onToggleStatus, onUserUpdated, onUserDeleted }: {
  user: Employee
  onToggleStatus: (emp_id: string, newStatus: boolean) => void
  onUserUpdated: (updated: Employee) => void
  onUserDeleted: (emp_id: string) => void
}) {
  const [editOpen, setEditOpen] = useState(false)
  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleConfirmDelete = async () => {
    setDeleting(true)
    const { error } = await supabase.from("employee").delete().eq("emp_id", user.emp_id)
    if (error) { alert("Error deleting user: " + error.message); setDeleting(false); return }
    onUserDeleted(user.emp_id)
    setConfirmDeleteOpen(false)
    setDeleting(false)
  }

  return (
    <>
      <TableRow className="hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors">
        <TableCell className="font-medium truncate max-w-0" title={user.name}>{user.name}</TableCell>
        <TableCell className="text-gray-500 dark:text-gray-400 truncate max-w-0" title={user.email}>{user.email}</TableCell>
        <TableCell>{user.role ?? "Agent"}</TableCell>
        <TableCell className="truncate max-w-0" title={user.department}>{user.department}</TableCell>
        <TableCell className="text-center">
          <Button
            onClick={() => setConfirmStatusOpen(true)}
            className={`min-w-[90px] rounded-full text-sm font-semibold ${user.status ? "bg-emerald-700 hover:bg-emerald-800" : "bg-red-600 hover:bg-red-700"}`}
          >
            {user.status ? "Active" : "Inactive"}
          </Button>
        </TableCell>
        <TableCell className="text-center">
          <div className="flex items-center justify-center gap-3">
            <SquarePen className="h-4 w-4 text-gray-400 cursor-pointer hover:text-[#1F427A] dark:hover:text-[#c4a8ff] transition-colors" onClick={() => setEditOpen(true)} />
            <Trash2 className="h-4 w-4 text-gray-400 cursor-pointer hover:text-red-600 dark:hover:text-red-400 transition-colors" onClick={() => setConfirmDeleteOpen(true)} />
          </div>
        </TableCell>
      </TableRow>

      {confirmStatusOpen && createPortal(
        <ConfirmStatusModal name={user.name} status={user.status} onConfirm={() => { onToggleStatus(user.emp_id, !user.status); setConfirmStatusOpen(false) }} onCancel={() => setConfirmStatusOpen(false)} />,
        document.body
      )}
      {confirmDeleteOpen && createPortal(
        <ConfirmDeleteModal name={user.name} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDeleteOpen(false)} deleting={deleting} />,
        document.body
      )}
      {editOpen && createPortal(
        <EditAgentModal user={user} onClose={() => setEditOpen(false)} onSaved={onUserUpdated} />,
        document.body
      )}
    </>
  )
}

// ─── Employee Row ───────────────────────────────────────────────────────────

function EmployeeRow({ user, onToggleStatus, onEmployeeDeleted, onEmployeeUpdated }: {
  user: SubcaseEmployee
  onToggleStatus: (subcase_emp_id: string, newStatus: boolean) => void
  onEmployeeDeleted: (subcase_emp_id: string) => void
  onEmployeeUpdated: (updated: SubcaseEmployee) => void
}) {
  const [editOpen, setEditOpen] = useState(false)
  const [confirmStatusOpen, setConfirmStatusOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleConfirmDelete = async () => {
    setDeleting(true)
    const { error } = await supabase.from("subcase_employee").delete().eq("subcase_emp_id", user.subcase_emp_id)
    if (error) { alert("Error deleting employee: " + error.message); setDeleting(false); return }
    onEmployeeDeleted(user.subcase_emp_id)
    setConfirmDeleteOpen(false)
    setDeleting(false)
  }

  return (
    <>
      <TableRow className="hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors">
        <TableCell className="font-medium truncate max-w-0" title={user.name}>{user.name}</TableCell>
        <TableCell className="text-gray-500 dark:text-gray-400 truncate max-w-0" title={user.email}>{user.email}</TableCell>
        <TableCell>Employee</TableCell>
        <TableCell className="truncate max-w-0" title={user.department}>{user.department}</TableCell>
        <TableCell className="text-center">
          <Button
            onClick={() => setConfirmStatusOpen(true)}
            className={`min-w-[90px] rounded-full text-sm font-semibold ${user.status ? "bg-emerald-700 hover:bg-emerald-800" : "bg-red-600 hover:bg-red-700"}`}
          >
            {user.status ? "Active" : "Inactive"}
          </Button>
        </TableCell>
        <TableCell className="text-center">
          <div className="flex items-center justify-center gap-3">
            <SquarePen className="h-4 w-4 text-gray-400 cursor-pointer hover:text-[#1F427A] dark:hover:text-[#c4a8ff] transition-colors" onClick={() => setEditOpen(true)} />
            <Trash2 className="h-4 w-4 text-gray-400 cursor-pointer hover:text-red-600 dark:hover:text-red-400 transition-colors" onClick={() => setConfirmDeleteOpen(true)} />
          </div>
        </TableCell>
      </TableRow>

      {confirmStatusOpen && createPortal(
        <ConfirmStatusModal name={user.name} status={user.status} onConfirm={() => { onToggleStatus(user.subcase_emp_id, !user.status); setConfirmStatusOpen(false) }} onCancel={() => setConfirmStatusOpen(false)} />,
        document.body
      )}
      {confirmDeleteOpen && createPortal(
        <ConfirmDeleteModal name={user.name} onConfirm={handleConfirmDelete} onCancel={() => setConfirmDeleteOpen(false)} deleting={deleting} />,
        document.body
      )}
      {editOpen && createPortal(
        <EditEmployeeModal user={user} onClose={() => setEditOpen(false)} onSaved={onEmployeeUpdated} />,
        document.body
      )}
    </>
  )
}

// ─── Main Table ─────────────────────────────────────────────────────────────

export function AgentsTables({
  users,
  employees,
  loading,
  onToggleStatus,
  onToggleEmployeeStatus,
  onUserUpdated,
  onUserDeleted,
  onEmployeeDeleted,
  sortField,
  sortDirection,
  onSort,
}: AgentsTableProps) {
  const [employeeList, setEmployeeList] = useState<SubcaseEmployee[]>(employees)

  useEffect(() => { setEmployeeList(employees) }, [employees])

  const handleEmployeeUpdated = (updated: SubcaseEmployee) => {
    setEmployeeList(prev => prev.map(e => e.subcase_emp_id === updated.subcase_emp_id ? updated : e))
  }

  if (loading) {
    return <div className="flex items-center justify-center py-16 text-gray-400 dark:text-gray-500">Loading...</div>
  }

  if (users.length === 0 && employeeList.length === 0) {
    return <div className="flex items-center justify-center py-16 text-gray-400 dark:text-gray-500">No users found.</div>
  }

  return (
    <div className="w-full overflow-x-auto overflow-y-visible">
      <Table className="w-full min-w-[700px] border-collapse">
        <TableHeader className="bg-[#1F427A] dark:bg-[#393053]">
          <TableRow className="hover:bg-transparent dark:hover:bg-transparent border-none">
            <TableHead className="w-[20%]">
              <SortableHeader label="Name" field="name" sortField={sortField} sortDirection={sortDirection} onSort={onSort} />
            </TableHead>
            <TableHead className="text-white font-semibold w-[25%]">Email</TableHead>
            <TableHead className="text-white font-semibold w-[15%]">Role</TableHead>
            <TableHead className="w-[17%]">
              <SortableHeader label="Department" field="department" sortField={sortField} sortDirection={sortDirection} onSort={onSort} />
            </TableHead>
            <TableHead className="text-white font-semibold text-center w-[13%]">Status</TableHead>
            <TableHead className="text-white font-semibold text-center w-[10%]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map(user => (
            <AgentRow
              key={user.emp_id}
              user={user}
              onToggleStatus={onToggleStatus}
              onUserUpdated={onUserUpdated}
              onUserDeleted={onUserDeleted}
            />
          ))}
          {employeeList.map(emp => (
            <EmployeeRow
              key={emp.subcase_emp_id}
              user={emp}
              onToggleStatus={onToggleEmployeeStatus}
              onEmployeeDeleted={onEmployeeDeleted}
              onEmployeeUpdated={handleEmployeeUpdated}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}