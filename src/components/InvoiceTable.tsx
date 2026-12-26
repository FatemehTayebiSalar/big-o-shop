import type { Invoice } from "../types"

type InvoiceTableProps = {
  invoice: Invoice
}

function toman(value: number): string {
  return `${value.toLocaleString("fa-IR")} تومان`
}

export default function InvoiceTable({ invoice }: InvoiceTableProps) {
  return (
    <div className="invoice-scroll" role="region" aria-label="فاکتور سفارش" tabIndex={0}>
      <table className="invoice">
        <caption>فاکتور سفارش</caption>
        <thead>
          <tr>
            <th scope="col">کالا</th>
            <th scope="col">تعداد</th>
            <th scope="col">قیمت واحد</th>
            <th scope="col">تخفیف</th>
            <th scope="col">جمع</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line) => (
            <tr key={line.id}>
              <th scope="row">{line.name}</th>
              <td>{line.qty.toLocaleString("fa-IR")}</td>
              <td>{toman(line.unitPrice)}</td>
              <td>{line.percent === 0 ? "—" : `${line.percent.toLocaleString("fa-IR")}٪`}</td>
              <td>{toman(line.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={4}>جمع کالاها</th>
            <td>{toman(invoice.subtotal)}</td>
          </tr>
          <tr>
            <th scope="row" colSpan={4}>تخفیف</th>
            <td>{invoice.discount === 0 ? "—" : `− ${toman(invoice.discount)}`}</td>
          </tr>
          <tr>
            <th scope="row" colSpan={4}>هزینه ارسال</th>
            <td>{invoice.shipping === 0 ? "رایگان" : toman(invoice.shipping)}</td>
          </tr>
          <tr className="invoice-payable">
            <th scope="row" colSpan={4}>مبلغ قابل پرداخت</th>
            <td>{toman(invoice.payable)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
