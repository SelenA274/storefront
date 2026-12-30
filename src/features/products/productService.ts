import api from "@/lib/axios"
import type { ProductQuery } from "./filters"

export const productService = {
  getAll: (query: ProductQuery = {}) => api.get("/product", { params: query }),
  getById: (id: string) => api.get(`/product/${id}`),
  addRating: async (productId: string, rating: number, comment: string) => {
    return api.post(`/product/${productId}/rating`, { rating, comment })
  },

  getReviews: async (productId: string) => {
    return api.get(`/product/${productId}`)
  }
}
