"use client"

import React from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ExternalLink } from "lucide-react"

export type Customer = {
  customerId: string
  name: string
  contact: string
  channel: string
  channelIcon: React.ReactNode
  onViewProfile?: (customerId: string) => void
}

export type CustomerTableProps = {
  customers: Customer[]
  loading?: boolean
}

export function CustomerTable({ customers, loading }: CustomerTableProps) {
  if (loading) {
    return <div className="flex items-center justify-center py-16 text-gray-400 dark:text-gray-500">Loading...</div>
  }

  if (customers.length === 0) {
    return <div className="flex items-center justify-center py-16 text-gray-400 dark:text-gray-500">No customers found.</div>
  }

  return (
    <div className="w-full overflow-x-auto overflow-y-visible">
      <Table className="w-full min-w-[700px] border-collapse">
        <TableHeader className="bg-[#1F427A] dark:bg-[#393053]">
          <TableRow className="hover:bg-transparent dark:hover:bg-transparent border-none">
            <TableHead className="text-white font-semibold px-4 py-3">Customer ID</TableHead>
            <TableHead className="text-white font-semibold px-4 py-3">Name</TableHead>
            <TableHead className="text-white font-semibold px-4 py-3">Contact</TableHead>
            <TableHead className="text-white font-semibold px-4 py-3">Channel</TableHead>
            <TableHead className="text-white font-semibold text-center px-4 py-3">View Profile</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.map((c) => (
            <TableRow key={c.customerId} className="hover:bg-gray-50 dark:hover:bg-[#2e2f47] transition-colors">
              <TableCell className="px-4 py-3 truncate max-w-[180px]" title={c.customerId}>
                <button
                  onClick={() => c.onViewProfile?.(c.customerId)}
                  className="font-medium text-[#29406a] dark:text-[#c4a8ff] hover:underline hover:text-[#1F427A] dark:hover:text-white truncate text-left w-full transition-colors cursor-pointer"
                >
                  {c.customerId}
                </button>
              </TableCell>
              <TableCell className="px-4 py-3 truncate max-w-[180px]" title={c.name}>
                {c.name}
              </TableCell>
              <TableCell className="px-4 py-3 truncate max-w-[180px] text-gray-500 dark:text-gray-400" title={c.contact}>
                {c.contact}
              </TableCell>
              <TableCell className="px-4 py-3">
                <div className="flex items-center gap-2">
                  {c.channelIcon}
                  <span className="text-[#29406a] font-medium dark:text-[#c4a8ff] truncate">{c.channel}</span>
                </div>
              </TableCell>
              <TableCell className="text-center px-4 py-3">
                <div className="flex items-center justify-center">
                  <button
                    onClick={() => c.onViewProfile?.(c.customerId)}
                    className="w-7 h-7 flex items-center justify-center rounded text-gray-400 hover:text-[#1F427A] dark:hover:text-[#c4a8ff] hover:bg-[#dce4f0] dark:hover:bg-[#393053] transition-colors"
                    title="View Profile"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}