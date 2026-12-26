import type { CartItem, CartProduct } from "../types";

export function cartQty(cart: CartItem[], id: number): number {
    const cartItem = cart.find((item) => item.id === id)
    return cartItem === undefined ? 0 : cartItem.qty
}

export function canAdd(cart: CartItem[], id: number, limit: number): boolean {
    return cartQty(cart, id) < limit
}

export function addToCart(cart: CartItem[], product: CartProduct, limit: number): CartItem[] {
    if (!canAdd(cart, product.id, limit)) return cart
    const exists = cart.some((cartItem) => cartItem.id === product.id)
    if (exists) {
      return cart.map((cartItem) => cartItem.id === product.id ? {...cartItem , qty : cartItem.qty + 1} : cartItem)
    }
    return [...cart, {id: product.id, name: product.name, price: product.price, qty: 1 }]

}

export function decreaseItem(cart: CartItem[], id: number): CartItem[] {
    return cart
            .map((cartItem) => cartItem.id === id ? {...cartItem , qty : cartItem.qty - 1} : cartItem)
            .filter((cartItem) => cartItem.qty > 0)
}

export function fitCartToStock(cart: CartItem[], limitOf: (id: number) => number): CartItem[] {
    const fitted = cart
            .map((cartItem) => {
              const limit = limitOf(cartItem.id)
              return cartItem.qty > limit ? {...cartItem , qty : limit} : cartItem
            })
            .filter((cartItem) => cartItem.qty > 0)
    const changed = fitted.length !== cart.length || fitted.some((cartItem, index) => cartItem !== cart[index])
    return changed ? fitted : cart
}
