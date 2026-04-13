import { useEffect, useState } from "react"
import { Bell } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabaseClient"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"

import { useEmployee } from "../EmployeeContext/EmployeeContext"

type Notification = {
  id: number
  title: string
  message: string
  link: string
  is_read: boolean
  created_at: string
}

export default function AgentNotif() {

  const { employee } = useEmployee()
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    if (employee?.subcase_emp_id) {
      fetchNotifications()
    }

    const interval = setInterval(() => {
      fetchNotifications()
    }, 3000)

    return () => clearInterval(interval)
  }, [employee?.subcase_emp_id])

  async function fetchNotifications() {

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", employee?.subcase_emp_id)
      .order("created_at", { ascending: false })

    if (!error && data) {
      setNotifications(data)
    }

  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  async function handleClick(notif: Notification) {


    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notif.id)

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notif.id ? { ...n, is_read: true } : n
      )
    )

    if (notif.link) {
      navigate(notif.link)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
      date.getDate()
    ).padStart(2, "0")}/${date.getFullYear()} ${String(
      date.getHours()
    ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  };

  return (
    <Popover>

   
      <PopoverTrigger asChild>

        <Button
          variant="ghost"
          className="relative w-9 h-9 rounded-full flex items-center justify-center"
        >
          <Bell size={18} className="text-[#c4a8ff]" />

          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1.5 rounded-full">
              {unreadCount}
            </span>
          )}

        </Button>

      </PopoverTrigger>

      {/* Notification Panel */}
      <PopoverContent
        align="end"
        className="w-[360px] p-0 border border-[#2c1c59] bg-[#0f0720] text-white shadow-xl"
      >

        {/* Header */}
        <div className="px-4 py-3 border-b border-[#2c1c59] font-semibold">
          Notifications
        </div>

        {/* Notification List */}
        <ScrollArea className="h-[360px]">

          {notifications.length === 0 && (
            <p className="text-sm text-[#9d8fc4] p-4">
              No notifications
            </p>
          )}

          {notifications.map((notif) => (

            <div
            key={notif.id}
            onClick={() => handleClick(notif)}
            className={`relative px-4 py-3 border-b border-[#2c1c59] cursor-pointer hover:bg-[#1a0530] transition-colors`}
            >

            {/* Notification content */}
            <div className="pr-6">
                <p className="text-sm font-semibold text-[#e2d4ff]">{notif.title}</p>
                <p className="text-sm text-[#9d8fc4]">{notif.message}</p>
                <p className="text-xs">{formatDate(notif.created_at)}</p>
            </div>


            <span
                className={`absolute right-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full
                ${notif.is_read ? "bg-transparent" : "bg-[#6c3de8]"}`}
            />

            </div>

          ))}

        </ScrollArea>

      </PopoverContent>

    </Popover>
  )
}