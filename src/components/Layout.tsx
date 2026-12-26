import { Outlet } from "@tanstack/react-router"
import { useEffect } from "react"
import { cartCount } from "../cart/cartTotal"
import { stockLeft } from "../catalog/cardInfo"
import { useCartPanelStore } from "../hooks/useCartPanelStore"
import { useCartStore } from "../hooks/useCartStore"
import { useCatalog } from "../hooks/useCatalog"
import { useThemeStore } from "../hooks/useThemeStore"
import CartPanel from "./CartPanel"
import Footer from "./Footer"
import Header from "./Header"

export default function Layout() {
  const { state } = useCatalog()
  const cartOpen = useCartPanelStore((s) => s.open)
  const openPanel = useCartPanelStore((s) => s.openPanel)
  const closePanel = useCartPanelStore((s) => s.closePanel)
  const theme = useThemeStore((s) => s.theme)
  const count = useCartStore((s) => cartCount(s.items))
  const fitToStock = useCartStore((s) => s.fitToStock)

  useEffect(() => {
    if (state.status !== "success") return
    const stock = state.data.stock
    fitToStock((id) => stockLeft(stock, id))
  }, [state, fitToStock])

  const categories = state.status === "success" ? state.data.categories : []
  const shopName = state.status === "success" ? state.data.shop.name : "سوپر مارکت نمونه"

  useEffect(() => {
    document.title = `${shopName} · ${count.toLocaleString("fa-IR")} 🛒`
  }, [shopName, count])

  return (
    <div className="app" data-theme={theme}>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById("main-content")?.focus()
        }}
      >
        پرش به محتوای اصلی
      </a>
      <Header categories={categories} onCartClick={openPanel} />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <CartPanel open={cartOpen} onClose={closePanel} />
      <Footer categories={categories} />
    </div>
  )
}