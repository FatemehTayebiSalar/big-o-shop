import { Link, useSearch } from "@tanstack/react-router"
import { getCardInfo } from "../../catalog/cardInfo"
import { normalizeText, searchProducts } from "../../catalog/searchProducts"
import { useCatalog } from "../../hooks/useCatalog"
import CatalogMessage from "../CatalogMessage"
import ProductCard from "../ProductCard"

export default function SearchPage() {
  const { q } = useSearch({ from: "/search" })
  const { state, retry } = useCatalog()
  if (state.status !== "success") {
    return <CatalogMessage state={state} variant="list" onRetry={retry} />
  }
  const catalog = state.data

  if (normalizeText(q) === "") {
    return (
      <div className="msg load-msg">
        <p>برای جست‌وجو، نام یک محصول یا دسته را بنویسید.</p>
        <Link className="text-link" to="/">بازگشت به صفحه اصلی</Link>
      </div>
    )
  }
  const results = searchProducts(catalog.products, catalog.categories, q)

  return (
    <section>
      <div className="carousel-header">
        <h2>نتایج جست‌وجو برای «{q.trim()}» ({results.length.toLocaleString("fa-IR")})</h2>
        <Link className="text-link" to="/">بازگشت</Link>
      </div>
      {results.length === 0 ? (
        <p className="msg load-msg">محصولی با این عبارت پیدا نشد. عبارت دیگری را امتحان کنید.</p>
      ) : (
        <ul className="plp-grid">
          {results.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              info={getCardInfo(product, catalog.offeredProducts, catalog.stock)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
