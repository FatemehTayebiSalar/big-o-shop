import type { Invoice } from "../types"
import Badge from "./Badge"
import SavingsNote from "./SavingsNote"

type InvoiceTableProps = {
  invoice: Invoice
}

function toman(value: number): string {
  return `${value.toLocaleString("fa-IR")} تومان`
}

export default function InvoiceTable({ invoice }: InvoiceTableProps) {
  return (
    <div className="invoice-card">
      <table className="invoice">
        <caption>فاکتور سفارش</caption>
        <thead>
          <tr>
            <th scope="col">کالا</th>
            <th scope="col" className="invoice-amount">جمع</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line) => (
            <tr key={line.id}>
              <th scope="row" className="invoice-item">
                <span className="invoice-name">{line.name}</span>
                {line.percent > 0 && (
                  <Badge
                    text={`${line.percent.toLocaleString("fa-IR")}٪ تخفیف`}
                    readerText=""
                    className="line-badge"
                  />
                )}
                <span className="invoice-unit">
                  {line.qty.toLocaleString("fa-IR")} × {toman(line.finalUnitPrice)}
                  {line.percent > 0 && <del>{toman(line.unitPrice)}</del>}
                </span>
              </th>
              <td className="invoice-amount">{toman(line.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">جمع کالاها</th>
            <td className="invoice-amount">{toman(invoice.subtotal)}</td>
          </tr>
          <tr>
            <th scope="row">تخفیف</th>
            <td className="invoice-amount">
              {invoice.discount === 0 ? "—" : (
                <><bdi dir="ltr">−{invoice.discount.toLocaleString("fa-IR")}</bdi> تومان</>
              )}
            </td>
          </tr>
          <tr>
            <th scope="row">هزینه ارسال</th>
            <td className={invoice.shipping === 0 ? "invoice-amount invoice-free" : "invoice-amount"}>
              {invoice.shipping === 0 ? "رایگان" : toman(invoice.shipping)}
            </td>
          </tr>
          <tr className="invoice-payable">
            <th scope="row">مبلغ قابل پرداخت</th>
            <td className="invoice-amount">{toman(invoice.payable)}</td>
          </tr>
        </tfoot>
      </table>
      <SavingsNote amount={invoice.discount} />
    </div>
  )
}
