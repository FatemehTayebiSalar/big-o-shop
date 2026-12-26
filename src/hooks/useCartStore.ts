import { create } from "zustand"
import type { CartItem, CartProduct} from "../types"
import { loadCart, saveCart } from "../storage/cart"
import { addToCart, decreaseItem, fitCartToStock } from "../cart/cartItems"

type CartState = {
  items: CartItem[]
  add: (product: CartProduct, limit: number) => void
  remove: (id: number) => void
  fitToStock: (limitOf: (id: number) => number) => void
  clear: () => void
}

export const useCartStore = create<CartState>()((set) => ({
  items: loadCart(),
  add: (product, limit) => set((s) => ({ items: addToCart(s.items, product, limit) })),
  remove: (id) => set((s) => ({ items: decreaseItem(s.items, id) })),
  fitToStock: (limitOf) => set((s) => ({ items: fitCartToStock(s.items, limitOf) })),
  clear: () => set({ items: [] }),
}))

useCartStore.subscribe((state) => saveCart(state.items))
