import { useRef } from "react"
import { canAdd } from "../cart/cartItems"
import { stockLeft } from "../catalog/cardInfo"
import { invoiceLines, linesSavings, linesTotal } from "../checkout/invoice"
import { useCartStore } from "../hooks/useCartStore"
import { useCatalog } from "../hooks/useCatalog"
import { useFocusTrap } from "../hooks/useFocusTrap"
import CartFooter from "./CartFooter"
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
  const catalog = state.status === "success" ? state.data : null
  const lines = catalog === null ? null : invoiceLines(items, catalog.offeredProducts)
  const limitOf = (id: number) => catalog === null ? 0 : stockLeft(catalog.stock, id)
  const emojiOf = (id: number) => catalog?.products.find((product) => product.id === id)?.emoji ?? ""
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
                  emoji={emojiOf(item.id)}
                  line={lines?.find((line) => line.id === item.id)}
                  canAdd={canAdd(items, item.id, limitOf(item.id))}
                  stockLeft={limitOf(item.id)}
                  onAdd={(cartItem) => add(cartItem, limitOf(cartItem.id))}
                  onRemove={onRemove}
                />
              ))}
            </ul>
          )}
          <CartFooter
            total={lines === null ? null : linesTotal(lines)}
            savings={lines === null ? 0 : linesSavings(lines)}
            hasItems={items.length > 0}
            onCheckout={onClose}
          />
        </div>
      </aside>
    </>
  )
}
