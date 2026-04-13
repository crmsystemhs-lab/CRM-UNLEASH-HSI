import { useState, useMemo, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import Navbar from "../adminNavBar/adminNavBar"
import { Button } from "@/components/ui/button"
import { CustomerTable } from "./components/CustomerTable"
import { CustomerFilter } from "./components/CustomerFilter"
import { CustomerStatCards } from "./components/CustomerStatCard"
import { supabase } from "@/lib/supabaseClient"
import type { Customer } from "./components/CustomerTable"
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
function EmailIcon() {
  return <img src="https://cdn.simpleicons.org/gmail/EA4335" alt="Email" width="18" height="18" />
}
function FacebookIcon() {
  return <img src="https://cdn.simpleicons.org/facebook/1877F2" alt="Facebook" width="18" height="18" />
}

function getChannelIcon(channel: string) {
  switch (channel?.toLowerCase()) {
    case "viber":             return <ViberIcon />
    case "messenger":         return <MessengerIcon />
    case "whatsapp":          return <WhatsAppIcon />
    case "email":             return <EmailIcon />
    case "facebook":          return <FacebookIcon />
    case "sms/text messaging":
    case "sms":               return <MessageSquare className="w-[18px] h-[18px] text-gray-500" />
    case "voice call":        return <Phone className="w-[18px] h-[18px] text-gray-500" />
    default:                  return null
  }
}

const ITEMS_PER_PAGE = 5

async function fetchCustomers() {
  const { data, error } = await supabase.from("customer").select("*")
    .order("created_at", { ascending: true })
  if (error) throw error
  return data || []
}

function CustomerProfile() {
  const navigate = useNavigate()
  const location = useLocation()
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  const [channelFilter, setChannelFilter] = useState("all")
  const [sort, setSort] = useState<"asc" | "desc" | "default">("default")

  const activePage = ROUTE_TO_KEY[location.pathname] ?? "customer"

  const handleNavigate = (key: string) => {
    const route = NAV_ROUTES[key]
    if (route) navigate(route)
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const data = await fetchCustomers()
        setCustomers(data)
      } catch (err) {
        console.error(err)
      }
      setLoading(false)
    }
    load()
  }, [])

  useEffect(() => { setCurrentPage(1) }, [channelFilter, sort])

  const handleViewProfile = (customerId: string) => {
    navigate("/customer/profile", { state: { customerId } })
  }

  const handleCreateCase = (customerId: string) => {
    navigate("/cases/new", { state: { customerId } })
  }

  const handleSendMessage = (customerId: string) => {
    console.log("Send message to", customerId)
  }

  const handleToggleStatus = async (customerId: string) => {
    console.log("Toggle status for", customerId)
  }

  const handleDelete = async (customerId: string) => {
    const { error } = await supabase.from("customer").delete().eq("customer_id", customerId)
    if (error) { alert("Error deleting customer: " + error.message); return }
    setCustomers(prev => prev.filter(c => c.customer_id !== customerId))
  }

  const filteredCustomers = useMemo(() => {
    let result = [...customers]
    if (channelFilter !== "all")
      result = result.filter(c => c.channel?.toLowerCase() === channelFilter)
    if (sort === "asc") result.sort((a, b) => a.name?.localeCompare(b.name))
    if (sort === "desc") result.sort((a, b) => b.name?.localeCompare(a.name))
    return result
  }, [customers, channelFilter, sort])

  const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE) || 1
  const safePage = Math.min(currentPage, totalPages)

  const currentCustomers = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredCustomers.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredCustomers, safePage])

  const allMappedCustomers: Customer[] = customers.map(c => ({
    customerId: c.display_id || c.customer_id,
    name: c.name,
    contact: c.contact,
    channel: c.channel,
    channelIcon: getChannelIcon(c.channel),
  }))

  const tableCustomers: Customer[] = currentCustomers.map(c => ({
    customerId: c.display_id || c.customer_id,
    name: c.name,
    contact: c.contact,
    channel: c.channel,
    channelIcon: getChannelIcon(c.channel),
    onViewProfile: () => handleViewProfile(c.customer_id),
    onCreateCase: () => handleCreateCase(c.customer_id),
    onSendMessage: () => handleSendMessage(c.customer_id),
    onToggleStatus: () => handleToggleStatus(c.customer_id),
    onDelete: () => handleDelete(c.customer_id),
  }))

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

      <div className="mx-auto px-8 pb-8">
        <h1 className="text-3xl font-extrabold tracking-tight mb-1 pt-8">Customers</h1>
        <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm mb-6">View Customers</p>

        <CustomerStatCards customers={customers} />

        <CustomerFilter
          customers={allMappedCustomers}
          channelFilter={channelFilter}
          onChannelChange={setChannelFilter}
          onSortChange={setSort}
          onResetAll={() => { setChannelFilter("all"); setSort("default") }}
        />

        <div className="rounded-xl overflow-hidden shadow-sm bg-white dark:bg-[#1e1e2e]">
          <CustomerTable customers={tableCustomers} loading={loading} />
        </div>

        <div className="flex items-center justify-between px-1 py-3 mt-4">
          <span className="text-xs text-[#29406a] dark:text-[#c4a8ff]">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" size="xs" className="px-4 py-1 rounded font-semibold text-xs shadow"
              onClick={() => setCurrentPage(prev => prev - 1)} disabled={safePage === 1}>
              Previous
            </Button>
            <Button variant="secondary" size="xs" className="px-4 py-1 rounded font-semibold text-xs shadow"
              onClick={() => setCurrentPage(prev => prev + 1)} disabled={safePage === totalPages}>
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerProfile