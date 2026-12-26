import { canAdd } from '../cart/cartItems'
import { useCartStore } from '../hooks/useCartStore'
import type { CardInfo, Product } from '../types'
import Badge from './Badge'
import Price from './Price'
import { Link } from '@tanstack/react-router'

type ProductCardProps = {
  product: Product
  info?: CardInfo | undefined
  anchorId?: string | undefined
}

export default function ProductCard({ product, info = {}, anchorId }: ProductCardProps) {
  const { percent, label, finalPrice, inStock = true, stockLeft = 0 } = info
  const titleId = `product-${product.id}`
  const add = useCartStore((s) => s.add)
  const capped = useCartStore((s) => inStock && !canAdd(s.items, product.id, stockLeft))

  return (
    <li id={anchorId}>
      <article className={inStock ? 'product-card' : 'product-card out-of-stock'}>
        <span className="product-img" aria-hidden="true">{product.emoji}</span>
        {!inStock && <Badge text="ناموجود" readerText="ناموجود" className="stock-badge" />}
        {inStock && label !== undefined && percent !== undefined && (
          <Badge text={`${percent.toLocaleString('fa-IR')} ٪`} readerText={label} className="discount-badge" />
        )}
        <h3 id={titleId}>
          <Link to="/product/$productId" params={{ productId: String(product.id) }}>
            {product.name}
          </Link>
        </h3>
        <p>{product.unit}</p>
        {capped && <p className="stock-cap">اتمام موجودی · {stockLeft.toLocaleString('fa-IR')} عدد</p>}
        <div className="card-footer">
          <Price price={product.price} finalPrice={finalPrice} />
          <button type="button" aria-describedby={titleId} disabled={!inStock || capped} onClick={() => add(product, stockLeft)}>
            <span aria-hidden="true">+</span>
            <span className="visually-hidden">{capped ? "همه موجودی این کالا در سبد خرید شما است" : "افزودن به سبد خرید"}</span>
          </button>
        </div>
      </article>
    </li>
  )
}