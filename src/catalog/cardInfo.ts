import type { CardInfo, Offer, Product, Stock } from '../types';

export function finalPrice(price: number, percent: number): number {
  return Math.round(price - (percent * price) / 100);
}

export function stockLeft(stock: Stock, productId: number): number {
  return stock.items[productId] ?? 0;
}

export function getCardInfo(product: Product, offers: Offer[], stock: Stock): CardInfo {
  const offer = offers.find(offered => offered.productId === product.id);
  const remaining = stockLeft(stock, product.id);
  const info: CardInfo = { inStock: remaining > 0, stockLeft: remaining };

  if (offer) {
    info.label = offer.label;
    info.percent = offer.percent;
    info.finalPrice = finalPrice(product.price, offer.percent);
  }

  return info;
}