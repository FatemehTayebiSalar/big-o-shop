import { Link } from "@tanstack/react-router"
import SavingsNote from "./SavingsNote"

type CartFooterProps = {
  total: number | null
  savings: number
  hasItems: boolean
  onCheckout: () => void
}

export default function CartFooter({ total, savings, hasItems, onCheckout }: CartFooterProps) {
  return (
    <div className="cart-footer" hidden={!hasItems}>
      <p className="cart-total" aria-live="polite">
        جمع کل : {total === null ? "در حال محاسبه..." : `${total.toLocaleString("fa-IR")} تومان`}
      </p>
      <SavingsNote amount={savings} />
      <Link className="add-button cart-checkout" to="/checkout" onClick={onCheckout}>تسویه‌حساب</Link>
    </div>
  )
}
