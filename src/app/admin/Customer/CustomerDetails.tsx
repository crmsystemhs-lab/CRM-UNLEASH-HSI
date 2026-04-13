import { useState, useEffect, useMemo } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import Navbar from "../adminNavBar/adminNavBar"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabaseClient"
import Priority from "../Cases/Dashboard/tableComponents/priority"
import AssignedAgent from "../Cases/Dashboard/tableComponents/assignedAgent"
import Status from "../Cases/Dashboard/tableComponents/status"
import { CustomerInfoCard } from "./components/CustomerInfoCard"
import { Phone, MessageSquare } from "lucide-react"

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

function ViberIcon() {
  return <img src="https://cdn.simpleicons.org/viber/7360F2" alt="Viber" width="18" height="18" />
}
function MessengerIcon() {
  return <img src="https://cdn.simpleicons.org/messenger/0099FF" alt="Messenger" width="18" height="18" />
}
function WhatsAppIcon() {
  return <img src="https://cdn.simpleicons.org/whatsapp/25D366" alt="WhatsApp" width="18" height="18" />
}
function FacebookIcon() {
  return <img src="https://cdn.simpleicons.org/facebook/1877F2" alt="Facebook" width="18" height="18" />
}
function EmailIcon() {
  return <img src="https://cdn.simpleicons.org/gmail/EA4335" alt="Email" width="18" height="18" />
}

function getChannelIcon(channel: string) {
  switch (channel?.toLowerCase()) {
    case "viber":               return <ViberIcon />
    case "messenger":           return <MessengerIcon />
    case "whatsapp":            return <WhatsAppIcon />
    case "facebook":            return <FacebookIcon />
    case "email":               return <EmailIcon />
    case "sms/text messaging":
    case "sms":                 return <MessageSquare className="w-[18px] h-[18px] text-gray-500" />
    case "voice call":          return <Phone className="w-[18px] h-[18px] text-gray-500" />
    default:                    return null
  }
}

const ITEMS_PER_PAGE = 5

export default function CustomerDetails() {
  const navigate = useNavigate()
  const location = useLocation()

  const { customerId } = (location.state as { customerId: string }) || {}

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "customer-profile"

  const handleNavigate = (key: string) => {
    const route = NAV_ROUTES[key]
    if (route) navigate(route)
  }

  const [customer, setCustomer] = useState<any>(null)
  const [cases, setCases] = useState<any[]>([])
  const [loadingCustomer, setLoadingCustomer] = useState(true)
  const [loadingCases, setLoadingCases] = useState(true)
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    if (!customerId) return
    const fetchCustomer = async () => {
      setLoadingCustomer(true)
      const { data, error } = await supabase
        .from("customer")
        .select("*")
        .eq("customer_id", customerId)
        .single()
      if (!error) setCustomer(data)
      setLoadingCustomer(false)
    }
    fetchCustomer()
  }, [customerId])

  const fetchCases = async () => {
    setLoadingCases(true)
    const { data, error } = await supabase
      .from("cases")
      .select("*")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: true })
    if (!error) setCases(data || [])
    setLoadingCases(false)
  }

  useEffect(() => {
    if (!customerId) return
    fetchCases()
  }, [customerId])

  const filteredCases = useMemo(() => {
    if (!search.trim()) return cases
    const q = search.toLowerCase()
    return cases.filter(c =>
      String(c.case_id).toLowerCase().includes(q) ||
      c.subject?.toLowerCase().includes(q) ||
      c.contact?.toLowerCase().includes(q)
    )
  }, [cases, search])

  const totalPages = Math.ceil(filteredCases.length / ITEMS_PER_PAGE) || 1
  const safePage = Math.min(currentPage, totalPages)

  const paginatedCases = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredCases.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredCases, safePage])

  useEffect(() => { setCurrentPage(1) }, [search])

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

      <div className="mx-auto px-4 sm:px-8 py-8">
        <h1 className="text-3xl font-extrabold tracking-tight mb-1">Customer Profile</h1>
        <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm mb-6">View Customer Profile</p>

        {/* Customer Info Card */}
        {loadingCustomer ? (
          <div className="flex items-center justify-center py-10 text-gray-400">Loading...</div>
        ) : customer ? (
          <CustomerInfoCard
            name={customer.name}
            customerId={customer.display_id || customer.customer_id}
            contact={customer.contact}
            channel={customer.channel}
            channelIcon={getChannelIcon(customer.channel)}
          />
        ) : (
          <div className="flex items-center justify-center py-10 text-gray-400">Customer not found.</div>
        )}

        {/* Cases Filed */}
        <h2 className="text-xl font-extrabold tracking-tight mb-1">Cases Filed</h2>
        <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm mb-4">Cases associated with this customer</p>

        {/* Search row */}
        <div className="flex items-center justify-end mb-4 gap-2">
          <input
            type="text"
            placeholder="Search Case ID, Subject, Contact..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full max-w-xs px-3 py-1.5 rounded border border-[#d3d3d3] dark:border-[#393053] bg-white dark:bg-[#23243a] text-[#18122B] dark:text-white text-sm placeholder-[#b3a4d4] outline-none focus:ring-2 focus:ring-[#1F427A] dark:focus:ring-[#c4a8ff]"
          />
        </div>

        {/* Cases Table */}
        <div className="rounded-xl overflow-hidden shadow-sm bg-white dark:bg-[#1e1e2e]">
          {loadingCases ? (
            <div className="flex items-center justify-center py-16 text-gray-400 dark:text-gray-500">Loading...</div>
          ) : paginatedCases.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-gray-400 dark:text-gray-500">No cases found.</div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[700px] text-sm border-collapse">
                <thead>
                  <tr className="bg-[#1F427A] dark:bg-[#393053] text-white">
                    <th className="px-4 py-3 text-left font-semibold">Case ID</th>
                    <th className="px-4 py-3 text-left font-semibold">Subject</th>
                    <th className="px-4 py-3 text-left font-semibold">Channel</th>
                    <th className="px-4 py-3 text-left font-semibold">Contact</th>
                    <th className="px-4 py-3 text-left font-semibold">Priority</th>
                    <th className="px-4 py-3 text-left font-semibold">Status</th>
                    <th className="px-4 py-3 text-left font-semibold">Assigned Agent</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedCases.map((c) => (
                    <tr
                      key={c.case_id}
                      className="hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors border-b border-gray-100 dark:border-[#2e2f47] last:border-b-0"
                    >
                      <td
                        className="px-4 py-3 underline cursor-pointer font-medium text-[#29406a] dark:text-[#c4a8ff] hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap"
                        onClick={() => navigate(`/customer/profile/case/${c.case_id}`, { state: { caseId: c.case_id } })}
                      >
                        {c.case_id}
                      </td>
                      <td className="px-4 py-3 truncate max-w-[150px]">{c.subject}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {getChannelIcon(c.intake_channel)}
                          <span className="text-[#29406a] font-medium dark:text-[#c4a8ff]">{c.intake_channel}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">{c.contact}</td>
                      <td className="px-4 py-3">
                        <Priority id={c.case_id} />
                      </td>
                      <td className="px-4 py-3">
                        <Status id={c.case_id} onChanged={fetchCases} />
                      </td>
                      <td className="px-4 py-3 truncate max-w-[150px]">
                        <AssignedAgent id={c.assigned_to} caseId={c.case_id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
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
    </div>
  )
}