import type { CartItem } from "./cartSlice"

export function getItemPrice(item: CartItem): number {
  return item.variant?.price ?? item.product.price
}

export function getLineTotal(item: CartItem): number {
  return getItemPrice(item) * item.quantity
}

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + getLineTotal(item), 0)
}

// Works for cart items' variants and for order items, which store the same two fields.
export function getVariantName(
  variant?: { colorName?: string; sizeLabel?: string } | null
): string | null {
  return variant?.colorName || variant?.sizeLabel || null
}
