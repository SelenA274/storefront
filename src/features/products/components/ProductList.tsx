"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { setProducts, setLoading } from "../productSlice"
import { productService } from "../productService"
import ProductCard from "./ProductCard"
import { parseProductQuery, productsUrl } from "../filters"
import { formatSlug } from "../types"
import { toast } from "react-toastify"

export default function ProductList() {
  const dispatch = useAppDispatch()
  const { products, loading } = useAppSelector((state) => state.products)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { page = 1, department, subcategory } = parseProductQuery(searchParams)
  const filterSlug = subcategory || department
  const [totalPages, setTotalPages] = useState(1)

  const goToPage = (p: number) =>
    router.push(productsUrl(searchParams, { page: p > 1 ? String(p) : undefined }))

  useEffect(() => {
    // A slow response for old filters must not replace the current results.
    let stale = false
    const fetchProducts = async () => {
      dispatch(setLoading(true))
      try {
        const res = await productService.getAll(parseProductQuery(searchParams))
        if (stale) return
        const data = res.data.data || res.data.products || res.data
        dispatch(setProducts(Array.isArray(data) ? data : data.products ?? []))
        setTotalPages(res.data.totalPages ?? 1)
      } catch {
        if (stale) return
        dispatch(setProducts([]))
        toast.error("Failed to load products")
      } finally {
        if (!stale) dispatch(setLoading(false))
      }
    }
    fetchProducts()
    return () => {
      stale = true
    }
  }, [dispatch, searchParams])

  if (loading) return <p className="text-center py-20 text-gray-400">Loading...</p>
  if (!products.length)
    return (
      <p className="text-center py-20 text-gray-400">
        No products found{filterSlug ? ` in "${formatSlug(filterSlug)}"` : ""}.
      </p>
    )

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-12">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page === 1}
            className="px-5 py-2 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gray-400 transition disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ← Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => goToPage(p)}
              className={`w-9 h-9 rounded-full text-sm font-semibold transition ${
                p === page
                  ? "bg-gray-900 text-white"
                  : "border border-gray-200 text-gray-600 hover:border-gray-400"
              }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            className="px-5 py-2 rounded-full border border-gray-200 text-sm text-gray-600 hover:border-gray-400 transition disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}