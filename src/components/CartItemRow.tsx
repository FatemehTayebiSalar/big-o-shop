import type { CartItem, InvoiceLine } from "../types"
import Badge from "./Badge"

type CartItemRowProps = {
  item: CartItem
  emoji: string
  line: InvoiceLine | undefined
  canAdd: boolean
  stockLeft: number
  onAdd: (item: CartItem) => void
  onRemove: (id: number) => void
}

export default function CartItemRow({ item, emoji, line, canAdd, stockLeft, onAdd, onRemove }: CartItemRowProps) {
  const capped = !canAdd && stockLeft > 0
  const discounted = line !== undefined && line.percent > 0
  const unitPrice = line === undefined ? item.price : line.finalUnitPrice
  return (
    <li className="cart-item">
        <span className="cart-item-emoji" aria-hidden="true">{emoji}</span>
        <div className="cart-item-info">
            <p className="cart-item-name">{item.name}</p>
            {discounted && (
              <Badge text={`${line.percent.toLocaleString("fa-IR")}٪ تخفیف`} readerText="" className="line-badge" />
            )}
            <p className="cart-item-price">
              <strong>{unitPrice.toLocaleString("fa-IR")} تومان</strong>
              {discounted && <del>{item.price.toLocaleString("fa-IR")} تومان</del>}
            </p>
        </div>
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
