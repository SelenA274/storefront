import { DEPARTMENTS } from "./types"

export const SORT_OPTIONS = [
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
]

export interface ProductQuery {
  search?: string
  department?: string
  subcategory?: string
  minPrice?: string
  maxPrice?: string
  sort?: string
  page?: number
}

// The URL can be edited by hand, so anything the API would choke on is dropped.
function parsePrice(value: string | null): string | undefined {
  return value && /^\d+(\.\d+)?$/.test(value) ? value : undefined
}

export function parseProductQuery(params: URLSearchParams): ProductQuery {
  const page = Number(params.get("page"))
  const sort = params.get("sort")
  let department = params.get("department") || undefined
  let subcategory = params.get("subcategory") || undefined

  // Older links use ?category= for either level.
  const category = params.get("category")
  if (category && !department && !subcategory) {
    if (DEPARTMENTS.some(({ slug }) => slug === category)) department = category
    else subcategory = category
  }

  return {
    search: params.get("search")?.trim() || undefined,
    department,
    subcategory,
    minPrice: parsePrice(params.get("minPrice")),
    maxPrice: parsePrice(params.get("maxPrice")),
    sort: SORT_OPTIONS.some(({ value }) => value === sort) ? sort! : undefined,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

// Changes some params and keeps the rest. An empty value removes the param.
export function productsUrl(
  current: URLSearchParams,
  changes: Record<string, string | undefined>
): string {
  const params = new URLSearchParams(current)
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  const query = params.toString()
  return query ? `/products?${query}` : "/products"
}
