import { useState } from "react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Search as SearchIcon } from "lucide-react"

export type SearchProps<T> = {
  data: T[]
  onSearch: (results: T[]) => void
  searchKeys?: (keyof T)[]
  customFilter?: (item: T, term: string) => boolean
  placeholder?: string
  className?: string
}

export default function Search<T>({
  data,
  onSearch,
  searchKeys = [],
  customFilter,
  placeholder = "Search...",
  className = "",
}: SearchProps<T>) {
  const [searchTerm, setSearchTerm] = useState("")

  const handleSearch = (term: string) => {
    setSearchTerm(term)

    const filtered = data.filter(item => {
      if (customFilter) {
        return customFilter(item, term)
      }

      const lowerTerm = term.toLowerCase()
      return searchKeys.some(key => {
        const value = item[key]
        if (value === undefined || value === null) return false
        return String(value).toLowerCase().includes(lowerTerm)
      })
    })

    onSearch(filtered)
  }

  return (
    <InputGroup className={`max-w-xs bg-white ${className}`.trim()}>
      <InputGroupInput
        placeholder={placeholder}
        value={searchTerm}
        onChange={e => handleSearch(e.target.value)}
      />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
    </InputGroup>
  )
}
