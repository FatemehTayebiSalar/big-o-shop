import { finalPrice } from "../catalog/cardInfo"
import type { CartItem, Invoice, InvoiceLine, Offer, Shop } from "../types"

export function invoiceLines(items: CartItem[], offers: Offer[]): InvoiceLine[] {
  return items.map((item) => {
    const offer = offers.find((offered) => offered.productId === item.id)
    const percent = offer === undefined ? 0 : offer.percent
    const finalUnitPrice = finalPrice(item.price, percent)
    return {
      id: item.id,
      name: item.name,
      qty: item.qty,
      unitPrice: item.price,
      percent,
      finalUnitPrice,
      lineTotal: finalUnitPrice * item.qty,
    }
  })
}

export function linesTotal(lines: InvoiceLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineTotal, 0)
}

export function linesSavings(lines: InvoiceLine[]): number {
  return lines.reduce((sum, line) => sum + (line.unitPrice - line.finalUnitPrice) * line.qty, 0)
}

export function shippingFee(itemsTotal: number, lineCount: number, shop: Shop): number {
  if (lineCount === 0) return 0
  return itemsTotal > shop.freeDeliveryOver ? 0 : shop.deliveryFee
}

export function buildInvoice(items: CartItem[], offers: Offer[], shop: Shop): Invoice {
  const lines = invoiceLines(items, offers)
  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0)
  const itemsTotal = linesTotal(lines)
  const shipping = shippingFee(itemsTotal, lines.length, shop)
  return {
    lines,
    subtotal,
    discount: linesSavings(lines),
    itemsTotal,
    shipping,
    payable: itemsTotal + shipping,
  }
}
