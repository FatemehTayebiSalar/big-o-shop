import { useRef } from "react"
import { canAdd } from "../cart/cartItems"
import { stockLeft } from "../catalog/cardInfo"
import { useCartStore } from "../hooks/useCartStore"
import { useCatalog } from "../hooks/useCatalog"
import { useFocusTrap } from "../hooks/useFocusTrap"
import CartItemRow from "./CartItemRow"

type CartPanelProps = {
  open: boolean
  onClose: () => void
}

export default function CartPanel({ open, onClose }: CartPanelProps) {
  const items = useCartStore((s) => s.items)
  const add = useCartStore((s) => s.add)
  const onRemove = useCartStore((s) => s.remove)
  const { state } = useCatalog()
  const panelRef = useRef<HTMLElement>(null)
  useFocusTrap(panelRef, open)
  if (!open) return null
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0)
  const limitOf = (id: number) => state.status === "success" ? stockLeft(state.data.stock, id) : 0
  return (
    <>
      <div className="cart-backdrop" onClick={onClose} />
      <aside
        ref={panelRef}
        className="cart-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose()
        }}
      >
        <div className="cart-panel-body">
          <div className="cart-panel-header">
            <h2 id="cart-title">سبد خرید</h2>
            <button type="button" onClick={onClose}>
              <span aria-hidden="true">×</span>
              <span className="visually-hidden">بستن سبد خرید</span>
            </button>
          </div>
          {items.length === 0 ? (
            <p>سبد خرید شما خالی می باشد</p>
          ) : (
            <ul className="cart-list">
              {items.map((item) => (
                <CartItemRow
                  key={item.id}
                  item={item}
                  canAdd={canAdd(items, item.id, limitOf(item.id))}
                  stockLeft={limitOf(item.id)}
                  onAdd={(cartItem) => add(cartItem, limitOf(cartItem.id))}
                  onRemove={onRemove}
                />
              ))}
            </ul>
          )}
          <p className="cart-total" aria-live="polite" hidden={items.length === 0}>
            جمع کل : {total.toLocaleString("fa-IR")} تومان
          </p>
        </div>
      </aside>
    </>
  )
}
