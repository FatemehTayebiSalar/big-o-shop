import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import type { KeyboardEvent } from "react"
import { getCardInfo } from "../catalog/cardInfo"
import { normalizeText, searchProducts } from "../catalog/searchProducts"
import { useCatalog } from "../hooks/useCatalog"
import { closeMobileMenu } from "../hooks/mobileMenu"
import type { Product } from "../types"
import Price from "./Price"

const SUGGESTION_LIMIT = 5
const LIST_ID = "search-suggestions"

function optionId(index: number): string {
  return `search-option-${index}`
}

export default function SearchBox() {
  const { state } = useCatalog()
  const navigate = useNavigate()
  const href = useRouterState({ select: (s) => s.location.href })
  const [text, setText] = useState("")
  const [active, setActive] = useState(-1)
  const [openAt, setOpenAt] = useState<string | null>(null)

  const catalog = state.status === "success" ? state.data : null
  const results = catalog === null ? [] : searchProducts(catalog.products, catalog.categories, text)
  const suggestions = catalog === null ? [] : results
    .map((product) => ({ product, info: getCardInfo(product, catalog.offeredProducts, catalog.stock) }))
    .sort((a, b) => Number(a.info.inStock === false) - Number(b.info.inStock === false))
    .slice(0, SUGGESTION_LIMIT)
  const open = catalog !== null && openAt === href && normalizeText(text) !== ""

  useEffect(() => {
    if (!open || active < 0) return
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" })
  }, [open, active])
  const optionCount = suggestions.length === 0 ? 0 : suggestions.length + 1
  const liveText = !open ? "" : results.length === 0
    ? "نتیجه‌ای پیدا نشد"
    : `${results.length.toLocaleString("fa-IR")} نتیجه پیدا شد`

  function close() {
    setOpenAt(null)
    setActive(-1)
  }

  function openProduct(product: Product) {
    close()
    navigate({ to: "/product/$productId", params: { productId: String(product.id) } })
  }

  function openResults() {
    close()
    navigate({ to: "/search", search: { q: text } })
  }

  function move(step: number) {
    if (optionCount === 0) return
    if (active < 0) {
      setActive(step > 0 ? 0 : optionCount - 1)
      return
    }
    setActive((active + step + optionCount) % optionCount)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!open) {
        setOpenAt(href)
        return
      }
      move(event.key === "ArrowDown" ? 1 : -1)
    } else if (event.key === "Escape" && open) {
      event.preventDefault()
      close()
    } else if (event.key === "Enter" && open && active >= 0) {
      event.preventDefault()
      const suggestion = suggestions[active]
      if (suggestion === undefined) openResults()
      else openProduct(suggestion.product)
    }
  }

  return (
    <form
      className="search-bar"
      onSubmit={(event) => {
        event.preventDefault()
        openResults()
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close()
      }}
    >
      <label htmlFor="search" className="visually-hidden">جستجو در محصولات</label>
      <input
        type="search"
        id="search"
        name="search"
        placeholder="جستجوی کالا..."
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={LIST_ID}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setActive(-1)
          setOpenAt(href)
        }}
        onKeyDown={handleKeyDown}
        onFocus={closeMobileMenu}
      />
      <button type="submit" className="visually-hidden">جستجو</button>
      <p className="visually-hidden" aria-live="polite">{liveText}</p>
      <ul
        id={LIST_ID}
        role="listbox"
        aria-label="پیشنهادهای جستجو"
        className="search-suggestions"
        hidden={!open}
        onMouseDown={(event) => event.preventDefault()}
      >
        {suggestions.length === 0 ? (
          <li id={optionId(0)} role="option" aria-selected={false} aria-disabled="true" className="search-option search-empty">
            نتیجه‌ای پیدا نشد
          </li>
        ) : (
          <>
            {suggestions.map(({ product, info }, index) => (
              <li
                key={product.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                className={info.inStock === false ? "search-option search-option-out" : "search-option"}
                onClick={() => openProduct(product)}
              >
                <span className="search-option-img" aria-hidden="true">{product.emoji}</span>
                <div className="search-option-text">
                  <span>{product.name}</span>
                  <Price price={product.price} finalPrice={info.finalPrice} />
                </div>
                {info.inStock === false && <span className="search-option-stock">ناموجود</span>}
              </li>
            ))}
            <li
              id={optionId(suggestions.length)}
              role="option"
              aria-selected={active === suggestions.length}
              className="search-option search-all"
              onClick={openResults}
            >
              دیدن همه نتایج
            </li>
          </>
        )}
      </ul>
    </form>
  )
}
