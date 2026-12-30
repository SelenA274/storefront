import api from "@/lib/axios"

export const cartService = {
  getCart: () => api.get("/cart"),
  addToCart: (productId: string, quantity: number, variantId?: string) =>
    api.post("/cart", { productId, quantity, ...(variantId && { variantId }) }),
  updateQty: (productId: string, quantity: number, variantId?: string) =>
    api.put(`/cart/${productId}`, { quantity }, { params: { variantId } }),
  removeItem: (productId: string, variantId?: string) =>
    api.delete(`/cart/${productId}`, { params: { variantId } }),
  clearCart: () => api.delete("/cart"),
  syncCart: (items: { productId: string; quantity: number }[]) =>
    api.post("/cart/sync", { items }),
}