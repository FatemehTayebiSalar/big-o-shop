import { Link, useParams } from "@tanstack/react-router"
import { canAdd } from "../../cart/cartItems"
import { getCardInfo } from "../../catalog/cardInfo"
import { findProduct } from "../../catalog/findProduct"
import { useCartPanelStore } from "../../hooks/useCartPanelStore"
import { useCartStore } from "../../hooks/useCartStore"
import { useCatalog } from "../../hooks/useCatalog"
import Badge from "../Badge"
import CatalogMessage from "../CatalogMessage"
import Price from "../Price"

export default function ProductPage() {
  const { productId } = useParams({ from: "/product/$productId" })
  const { state, retry } = useCatalog()
  const add = useCartStore((s) => s.add)
  const items = useCartStore((s) => s.items)
  const openPanel = useCartPanelStore((s) => s.openPanel)
  if (state.status !== "success") {
    return <CatalogMessage state={state} variant="product" onRetry={retry} />
  }
  const catalog = state.data
  const product = findProduct(catalog.products, productId)

  if (product === null) {
    return (
      <div className="msg load-msg">
        <p>محصول پیدا نشد</p>
        <Link className="text-link" to="/">بازگشت به صفحه اصلی</Link>
      </div>
    )
  }

  const { percent, label, finalPrice, inStock = true, stockLeft = 0 } = getCardInfo(product, catalog.offeredProducts, catalog.stock)
  const capped = inStock && !canAdd(items, product.id, stockLeft)

  return (
    <article className="product-page">
      <div className="product-page-img">
        <span aria-hidden="true">{product.emoji}</span>
        {!inStock && <Badge text="ناموجود" readerText="ناموجود" className="stock-badge" />}
        {inStock && label !== undefined && percent !== undefined && (
          <Badge text={`${percent.toLocaleString("fa-IR")} ٪`} readerText={label} className="discount-badge" />
        )}
      </div>
      <div className="product-page-info">
        <h2>{product.name}</h2>
        <p>{product.unit}</p>
        <Price price={product.price} finalPrice={finalPrice} />
        {capped ? (
          <button type="button" className="add-button" onClick={openPanel}>مشاهده سبد خرید</button>
        ) : (
          <button type="button" className="add-button" disabled={!inStock} onClick={() => add(product, stockLeft)}>
            {inStock ? "افزودن به سبد خرید" : "ناموجود"}
          </button>
        )}
        {capped && <p className="stock-note">همه موجودی این کالا ({stockLeft.toLocaleString("fa-IR")} عدد) در سبد شماست</p>}
        <Link className="text-link" to="/">بازگشت به صفحه اصلی</Link>
      </div>
    </article>
  )
}
