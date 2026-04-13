"use client"

import { useEffect, useRef, useState } from "react"
import { Users, UserPlus, Radio, TrendingUp } from "lucide-react"

interface CustomerStatCardsProps {
  customers: any[]
}

function useCountUp(target: number, duration = 800) {
  const [count, setCount] = useState(0)
  const raf = useRef<number | null>(null)

  useEffect(() => {
    const start = performance.now()
    const animate = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * target))
      if (progress < 1) raf.current = requestAnimationFrame(animate)
    }
    raf.current = requestAnimationFrame(animate)
    return () => { if (raf.current) cancelAnimationFrame(raf.current) }
  }, [target, duration])

  return count
}

function StatCard({
  label,
  value,
  total,
  icon: Icon,
  lightGradient,
  darkGradient,
  lightIconBg,
  darkIconBg,
  lightBadge,
  darkBadge,
  subtitle,
}: {
  label: string
  value: number
  total: number
  icon: React.ElementType
  lightGradient: string
  darkGradient: string
  lightIconBg: string
  darkIconBg: string
  lightBadge: string
  darkBadge: string
  subtitle?: string
}) {
  const animated = useCountUp(value)
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0

  return (
    <div
      className={`
        relative text-white rounded-2xl p-6 overflow-hidden group
        transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl shadow-lg
        ${lightGradient} ${darkGradient}
      `}
    >
      {/* Decorative circle */}
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10 pointer-events-none transition-transform duration-300 group-hover:scale-110" />

      {/* Top row */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-70 mb-1">{label}</p>
          <h2 className="text-5xl font-extrabold tracking-tight leading-none">{animated}</h2>
        </div>
        <div className={`p-3 rounded-xl shadow-inner ${lightIconBg} ${darkIconBg}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Percentage badge + trend */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full ${lightBadge} ${darkBadge}`}>
          {percentage}%
        </span>
        <span className="flex items-center gap-0.5 text-white/70 text-xs font-medium">
          <TrendingUp className="w-3.5 h-3.5" />
          {subtitle ?? "of total customers"}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-white/70 rounded-full transition-all duration-700 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Footer */}
      <p className="text-xs opacity-50 mt-3 font-medium">As of Today</p>
    </div>
  )
}

export function CustomerStatCards({ customers }: CustomerStatCardsProps) {
  const total = customers.length

  // New this month
  const now = new Date()
  const newThisMonth = customers.filter(c => {
    if (!c.created_at) return false
    const d = new Date(c.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length

  // Top channel count
  const channelCounts: Record<string, number> = {}
  customers.forEach(c => {
    const ch = c.channel?.toLowerCase() || "unknown"
    channelCounts[ch] = (channelCounts[ch] || 0) + 1
  })
  const topChannel = Object.entries(channelCounts).sort((a, b) => b[1] - a[1])[0]
  const topChannelCount = topChannel?.[1] ?? 0
  const topChannelName = topChannel ? topChannel[0].charAt(0).toUpperCase() + topChannel[0].slice(1) : "Channel"

  const cards = [
    {
      label: "Total Customers",
      value: total,
      icon: Users,
      lightGradient: "bg-gradient-to-br from-[#1F427A] to-[#2a5298]",
      darkGradient: "dark:bg-gradient-to-br dark:from-[#1a3a6b] dark:to-[#29406a]",
      lightIconBg: "bg-[#17336A]",
      darkIconBg: "dark:bg-[#12274f]",
      lightBadge: "bg-[#17336A]",
      darkBadge: "dark:bg-[#12274f]",
      subtitle: "of all customers",
    },
    {
      label: "New This Month",
      value: newThisMonth,
      icon: UserPlus,
      lightGradient: "bg-gradient-to-br from-[#579B7A] to-[#3e8a65]",
      darkGradient: "dark:bg-gradient-to-br dark:from-[#2e6b4f] dark:to-[#1e4d38]",
      lightIconBg: "bg-[#3e7a5c]",
      darkIconBg: "dark:bg-[#1e4d38]",
      lightBadge: "bg-[#3e7a5c]",
      darkBadge: "dark:bg-[#1e4d38]",
      subtitle: "of total customers",
    },
    {
      label: `Top Channel: ${topChannelName}`,
      value: topChannelCount,
      icon: Radio,
      lightGradient: "bg-gradient-to-br from-[#A5B1AB] to-[#8a9b93]",
      darkGradient: "dark:bg-gradient-to-br dark:from-[#3a4a44] dark:to-[#2a3830]",
      lightIconBg: "bg-[#7a8f86]",
      darkIconBg: "dark:bg-[#1e2e28]",
      lightBadge: "bg-[#7a8f86]",
      darkBadge: "dark:bg-[#1e2e28]",
      subtitle: "use this channel",
    },
  ]

  return (
    <div className="grid md:grid-cols-3 gap-6 mb-6">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} total={total} />
      ))}
    </div>
  )
}