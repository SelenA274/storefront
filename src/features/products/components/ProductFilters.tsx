"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"
import { toast } from "react-toastify"
import { parseProductQuery, productsUrl, SORT_OPTIONS } from "../filters"

const fieldClass =
  "border border-gray-200 bg-white rounded-full px-4 py-2 text-base md:text-sm focus:outline-none focus:border-[#c97a8f] transition"

function getFormValues(searchParams: URLSearchParams) {
  const { search = "", minPrice = "", maxPrice = "", sort = "" } = parseProductQuery(searchParams)
  return { search, minPrice, maxPrice, sort }
}

export default function ProductFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const applied = getFormValues(searchParams)
  const [form, setForm] = useState(applied)

  // Back/forward and category links change the URL without touching the form.
  const urlKey = searchParams.toString()
  const [lastUrlKey, setLastUrlKey] = useState(urlKey)
  if (urlKey !== lastUrlKey) {
    setLastUrlKey(urlKey)
    setForm(applied)
  }

  const apply = (next: typeof form) => {
    if (next.minPrice && next.maxPrice && Number(next.minPrice) > Number(next.maxPrice)) {
      toast.error("Min price cannot be higher than max price")
      return
    }
    setForm(next)
    router.push(
      productsUrl(searchParams, { ...next, search: next.search.trim(), page: undefined }),
      { scroll: false }
    )
  }

  const hasFilters = Object.values(applied).some(Boolean)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        apply(form)
      }}
      className="flex flex-col lg:flex-row lg:items-center gap-3 mb-10"
    >
      <div className="relative flex-1">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products"
          value={form.search}
          onChange={(e) => setForm({ ...form, search: e.target.value })}
          className={`${fieldClass} w-full pl-10`}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          aria-label="Minimum price"
          placeholder="Min $"
          value={form.minPrice}
          onChange={(e) => setForm({ ...form, minPrice: e.target.value })}
          className={`${fieldClass} flex-1 min-w-0 lg:flex-none lg:w-24`}
        />
        <span className="text-gray-400">–</span>
        <input
          type="number"
          min="0"
          step="any"
          inputMode="decimal"
          aria-label="Maximum price"
          placeholder="Max $"
          value={form.maxPrice}
          onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
          className={`${fieldClass} flex-1 min-w-0 lg:flex-none lg:w-24`}
        />
      </div>

      <select
        aria-label="Sort products"
        value={form.sort}
        onChange={(e) => apply({ ...form, sort: e.target.value })}
        className={`${fieldClass} text-gray-600`}
      >
        <option value="">Newest</option>
        {SORT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          className="flex-1 lg:flex-none bg-gray-900 text-white px-6 py-2.5 rounded-full hover:bg-[#c97a8f] transition text-xs uppercase tracking-widest"
        >
          Apply
        </button>
        {hasFilters && (
          <button
            type="button"
            onClick={() => apply({ search: "", minPrice: "", maxPrice: "", sort: "" })}
            className="text-sm text-gray-400 hover:text-gray-900 transition"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  )
}
