import type { CartItem } from "../types"

type CartItemRowProps = {
  item: CartItem
  canAdd: boolean
  stockLeft: number
  onAdd: (item: CartItem) => void
  onRemove: (id: number) => void
}

export default function CartItemRow({ item, canAdd, stockLeft, onAdd, onRemove }: CartItemRowProps) {
  const capped = !canAdd && stockLeft > 0
  return (
    <li className="cart-item">
        <p className="cart-item-name">{item.name}</p>
        <p className="cart-item-total">{(item.qty * item.price).toLocaleString("fa-IR")} تومان</p>
        <p className="cart-item-price">{item.price.toLocaleString("fa-IR")} تومان / عدد</p>
        <div className="cart-stepper">
            <button type="button" disabled={!canAdd} onClick={() => onAdd(item)}>
            <span aria-hidden="true">+</span>
            <span className="visually-hidden">{capped ? "همه موجودی این کالا در سبد خرید شما است" : "افزودن به تعداد محصول"}</span>
            </button>
            <span className="cart-stepper-qty">
            <span className="visually-hidden">تعداد: </span>
            {item.qty.toLocaleString("fa-IR")}
            </span>
            <button type="button" onClick={() => onRemove(item.id)}>
            <span aria-hidden="true">-</span>
            <span className="visually-hidden">کم کردن تعداد محصول</span>
            </button>
        </div>
        {capped && <p className="stock-cap cart-item-cap">اتمام موجودی · {stockLeft.toLocaleString("fa-IR")} عدد</p>}
    </li>
  )
}
