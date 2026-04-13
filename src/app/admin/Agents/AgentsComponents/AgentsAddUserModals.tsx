import { useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function AddUserModal({ isOpen, onClose, onUserAdded }: {
  isOpen: boolean
  onClose: () => void
  onUserAdded: () => void
}) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [roles, setRoles] = useState("")
  const [department, setDepartment] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const departments = ["Finance", "Tech Support", "Operations", "Customer Support"]
  const rolesList = ["Agent", "Employee"]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Guard: prevent re-submission if already loading or success
    if (loading || success) return

    setLoading(true)
    setError("")

    const table = roles === "Agent" ? "employee" : "subcase_employee"

    const { error: insertError } = await supabase.from(table).insert([
      { name, email, department, status: true },
    ])

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
    } else {
      await supabase.from("user_audit_logs").insert({
        action: "added",
        user_name: name,
        user_email: email,
        changed_at: new Date().toISOString(),
      })

      setSuccess(true)
      setLoading(false)
      onUserAdded()
      setTimeout(() => {
        handleClose()
      }, 1500)
    }
  }

  const handleClose = () => {
    onClose()
    setName("")
    setEmail("")
    setRoles("")
    setDepartment("")
    setError("")
    setSuccess(false)
  }

  if (!isOpen) return null

  const inputClass =
    "border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white placeholder:text-gray-400 dark:placeholder:text-white p-2 rounded outline-none focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff] w-full"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-[#1e1e2e] text-[#18122B] dark:text-white p-6 rounded-lg w-100 relative shadow-xl">
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white transition"
        >
          <X />
        </button>

        <h2 className="text-xl font-semibold mb-1">Add New User</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
          Agent will sign up using this email.
        </p>

        {error && (
          <div className="mb-3 px-3 py-2 rounded bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-3 px-3 py-2 rounded bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm">
            User added successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            className={inputClass}
            placeholder="Name"
            required
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Email"
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <Select value={roles} onValueChange={setRoles} required>
            <SelectTrigger className="border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white rounded p-2 w-full focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff]">
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white border border-gray-300 dark:border-[#393053]">
              {rolesList.map(role => (
                <SelectItem key={role} value={role} className="hover:bg-gray-100 dark:hover:bg-[#393053]">
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={department} onValueChange={setDepartment} required>
            <SelectTrigger className="border border-gray-300 dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white rounded p-2 w-full focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff]">
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white border border-gray-300 dark:border-[#393053]">
              {departments.map(dept => (
                <SelectItem key={dept} value={dept} className="hover:bg-gray-100 dark:hover:bg-[#393053]">
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="submit"
            disabled={!department || !roles || loading || success}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#1F427A] hover:bg-[#17336A] dark:bg-[#393053] dark:hover:bg-[#4a3f6b] text-white font-semibold rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Adding..." : success ? "Added!" : "Add User"}
          </Button>
        </form>
      </div>
    </div>
  )
}