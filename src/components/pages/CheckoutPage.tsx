import { Link } from "@tanstack/react-router"
import { useState } from "react"
import { buildInvoice } from "../../checkout/invoice"
import { makeOrderNumber } from "../../checkout/orderNumber"
import { useCartStore } from "../../hooks/useCartStore"
import { useCatalog } from "../../hooks/useCatalog"
import type { Invoice } from "../../types"
import CatalogMessage from "../CatalogMessage"
import CheckoutForm from "../CheckoutForm"
import DemoNote from "../DemoNote"
import InvoiceTable from "../InvoiceTable"
import OrderConfirmation from "../OrderConfirmation"

type Order = {
  orderNumber: string
  name: string
  invoice: Invoice
}

export default function CheckoutPage() {
  const { state, retry } = useCatalog()
  const items = useCartStore((s) => s.items)
  const clear = useCartStore((s) => s.clear)
  const [order, setOrder] = useState<Order | null>(null)

  if (order !== null) {
    return <OrderConfirmation orderNumber={order.orderNumber} name={order.name} invoice={order.invoice} />
  }
  if (state.status !== "success") {
    return <CatalogMessage state={state} variant="product" onRetry={retry} />
  }
  if (items.length === 0) {
    return (
      <div className="msg load-msg">
        <p>سبد خرید شما خالی است. اول چند کالا به سبد اضافه کنید.</p>
        <Link className="text-link" to="/">دیدن محصولات</Link>
      </div>
    )
  }
  const invoice = buildInvoice(items, state.data.offeredProducts, state.data.shop)

  return (
    <section className="checkout">
      <h2>تسویه‌حساب</h2>
      <DemoNote />
      <InvoiceTable invoice={invoice} />
      <CheckoutForm
        onConfirm={(values) => {
          setOrder({ orderNumber: makeOrderNumber(Date.now(), Math.random()), name: values.name.trim(), invoice })
          clear()
        }}
      />
    </section>
  )
}
