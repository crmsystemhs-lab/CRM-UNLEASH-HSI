"use client"

import { useState, useRef, useEffect } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SlidersHorizontal, ArrowUpAZ, ArrowDownAZ, LayoutList } from "lucide-react"
import type { Customer } from "./CustomerTable"

interface CustomerFilterProps {
  customers: Customer[]
  channelFilter: string
  onChannelChange: (value: string) => void
  onSortChange: (sort: "asc" | "desc" | "default") => void
  onResetAll: () => void
}

export function CustomerFilter({
  customers,
  channelFilter,
  onChannelChange,
  onSortChange,
  onResetAll,
}: CustomerFilterProps) {
  const [showSortMenu, setShowSortMenu] = useState(false)
  const [activeSort, setActiveSort] = useState<"asc" | "desc" | "default">("default")
  const menuRef = useRef<HTMLDivElement>(null)

  const channels = Array.from(new Set(customers.map(c => c.channel))).filter(Boolean)
  const isFilterActive = activeSort !== "default" || channelFilter !== "all"

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowSortMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSort = (sort: "asc" | "desc" | "default") => {
    if (sort === "default") {
      setActiveSort("default")
      onSortChange("default")
      onResetAll()
    } else {
      setActiveSort(sort)
      onSortChange(sort)
    }
    setShowSortMenu(false)
  }

  return (
    <div className="pb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

        {/* LEFT SIDE — Channel Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <Select value={channelFilter} onValueChange={onChannelChange}>
            <SelectTrigger className="w-52 bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white border rounded-lg">
              <SelectValue placeholder="All Channels" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-[#23243a] dark:border-[#393053] dark:text-white">
              <SelectItem value="all">All Channels</SelectItem>
              {channels.map(ch => (
                <SelectItem key={ch} value={ch.toLowerCase()}>
                  {ch}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* RIGHT SIDE — Sort Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowSortMenu(prev => !prev)}
            className="flex items-center gap-2 px-4 py-2 border dark:border-[#393053] rounded-lg bg-white dark:bg-[#23243a] dark:text-white hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors text-sm font-medium"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
            {isFilterActive && (
              <span className="ml-1 w-2 h-2 rounded-full bg-[#1F427A] dark:bg-[#c4a8ff]" />
            )}
          </button>

          {showSortMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#1e1e2e] border dark:border-[#393053] rounded-xl shadow-lg z-50 overflow-hidden">
              <p className="text-xs text-gray-400 dark:text-gray-500 px-3 pt-3 pb-1 font-semibold uppercase tracking-wide">
                Sort by Name
              </p>

              <button
                onClick={() => handleSort("default")}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors ${
                  activeSort === "default"
                    ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                <LayoutList className="h-4 w-4 shrink-0" />
                <div className="flex flex-col items-start">
                  <span>Default</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 font-normal">Reset all filters</span>
                </div>
                {activeSort === "default" && (
                  <span className="ml-auto text-[#1F427A] dark:text-[#c4a8ff]">✓</span>
                )}
              </button>

              <button
                onClick={() => handleSort("asc")}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors ${
                  activeSort === "asc"
                    ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                <ArrowUpAZ className="h-4 w-4 shrink-0" />
                Ascending (A-Z)
                {activeSort === "asc" && (
                  <span className="ml-auto text-[#1F427A] dark:text-[#c4a8ff]">✓</span>
                )}
              </button>

              <button
                onClick={() => handleSort("desc")}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors ${
                  activeSort === "desc"
                    ? "text-[#1F427A] dark:text-[#c4a8ff] font-semibold"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                <ArrowDownAZ className="h-4 w-4 shrink-0" />
                Descending (Z-A)
                {activeSort === "desc" && (
                  <span className="ml-auto text-[#1F427A] dark:text-[#c4a8ff]">✓</span>
                )}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}