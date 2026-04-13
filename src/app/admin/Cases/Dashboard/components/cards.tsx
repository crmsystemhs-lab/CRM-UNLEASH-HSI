"use client"

import { useEffect, useRef, useState } from "react"
import { TrendingUp, FilePlus, Clock, CheckCircle, AlertTriangle } from "lucide-react"
import type { TCaseDB } from "../tableComponents/caseDB.type"

type Props = {
  cases: TCaseDB[]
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
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10 pointer-events-none transition-transform duration-300 group-hover:scale-110" />

      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-70 mb-1">{label}</p>
          <h2 className="text-5xl font-extrabold tracking-tight leading-none">{animated}</h2>
        </div>
        <div className={`p-3 rounded-xl shadow-inner ${lightIconBg} ${darkIconBg}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <span className={`text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full ${lightBadge} ${darkBadge}`}>
          {percentage}%
        </span>
        <span className="flex items-center gap-0.5 text-white/70 text-xs font-medium">
          <TrendingUp className="w-3.5 h-3.5" />
          of total cases
        </span>
      </div>

      <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
        <div
          className="h-full bg-white/70 rounded-full transition-all duration-700 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="text-xs opacity-50 mt-3 font-medium">As of Today</p>
    </div>
  )
}

export default function Cards({ cases }: Props) {
  const newCasesCount = cases.filter((c) => c.status.toLowerCase() === "new").length
  const inProgressCasesCount = cases.filter((c) => c.status.toLowerCase() === "in progress").length
  const resolvedCasesCount = cases.filter((c) => c.status.toLowerCase() === "resolved").length
  const now = new Date()
  const breachedCount = cases.filter((c) => {
    const slaDue = new Date(c.SLA_due)
    return slaDue < now && c.status != "Resolved"
  }).length

  const totalCases = cases.length

  const cards = [
    {
      label: "New",
      value: newCasesCount,
      icon: FilePlus,
      lightGradient: "bg-gradient-to-br from-[#1F427A] to-[#2a5298]",
      darkGradient: "dark:bg-gradient-to-br dark:from-[#1a3a6b] dark:to-[#29406a]",
      lightIconBg: "bg-[#17336A]",
      darkIconBg: "dark:bg-[#12274f]",
      lightBadge: "bg-[#17336A]",
      darkBadge: "dark:bg-[#12274f]",
    },
    {
      label: "In Progress",
      value: inProgressCasesCount,
      icon: Clock,
      lightGradient: "bg-gradient-to-br from-[#579B7A] to-[#3e8a65]",
      darkGradient: "dark:bg-gradient-to-br dark:from-[#2e6b4f] dark:to-[#1e4d38]",
      lightIconBg: "bg-[#3e7a5c]",
      darkIconBg: "dark:bg-[#1e4d38]",
      lightBadge: "bg-[#3e7a5c]",
      darkBadge: "dark:bg-[#1e4d38]",
    },
    {
      label: "Resolved",
      value: resolvedCasesCount,
      icon: CheckCircle,
      lightGradient: "bg-gradient-to-br from-[#A5B1AB] to-[#8a9b93]",
      darkGradient: "dark:bg-gradient-to-br dark:from-[#3a4a44] dark:to-[#2a3830]",
      lightIconBg: "bg-[#7a8f86]",
      darkIconBg: "dark:bg-[#1e2e28]",
      lightBadge: "bg-[#7a8f86]",
      darkBadge: "dark:bg-[#1e2e28]",
    },
    {
      label: "Past Due",
      value: breachedCount,
      icon: AlertTriangle,
      lightGradient: "bg-gradient-to-br from-[#c0392b] to-[#e74c3c]",
      darkGradient: "dark:bg-gradient-to-br dark:from-[#922b21] dark:to-[#7b241c]",
      lightIconBg: "bg-[#a93226]",
      darkIconBg: "dark:bg-[#6e1f1a]",
      lightBadge: "bg-[#a93226]",
      darkBadge: "dark:bg-[#6e1f1a]",
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} total={totalCases} />
      ))}
    </div>
  )
}