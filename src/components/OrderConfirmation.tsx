import { Link } from "@tanstack/react-router"
import { useEffect, useRef } from "react"
import type { Invoice } from "../types"
import DemoNote from "./DemoNote"
import InvoiceTable from "./InvoiceTable"

type OrderConfirmationProps = {
  orderNumber: string
  name: string
  invoice: Invoice
}

export default function OrderConfirmation({ orderNumber, name, invoice }: OrderConfirmationProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    headingRef.current?.focus()
  }, [])

  return (
    <section className="checkout">
      <h2 ref={headingRef} tabIndex={-1}>سفارش شما ثبت شد</h2>
      <DemoNote />
      <p className="checkout-thanks">
        {name} عزیز، سفارش شما با شماره <bdi dir="ltr">{orderNumber}</bdi> ثبت شد.
      </p>
      <InvoiceTable invoice={invoice} />
      <Link className="text-link" to="/">بازگشت به فروشگاه</Link>
    </section>
  )
}
