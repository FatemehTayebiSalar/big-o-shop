import { Outlet, useRouterState } from "@tanstack/react-router"
import { useEffect } from "react"
import { BRAND_NAME } from "../brand"
import { cartCount } from "../cart/cartTotal"
import { stockLeft } from "../catalog/cardInfo"
import { useCartPanelStore } from "../hooks/useCartPanelStore"
import { useCartStore } from "../hooks/useCartStore"
import { useCatalog } from "../hooks/useCatalog"
import { closeMobileMenu } from "../hooks/mobileMenu"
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
  const href = useRouterState({ select: (s) => s.location.href })
  const count = useCartStore((s) => cartCount(s.items))
  const fitToStock = useCartStore((s) => s.fitToStock)

  useEffect(() => {
    if (state.status !== "success") return
    const stock = state.data.stock
    fitToStock((id) => stockLeft(stock, id))
  }, [state, fitToStock])

  useEffect(() => {
    if (cartOpen) closeMobileMenu()
  }, [cartOpen])

  useEffect(() => {
    closeMobileMenu()
  }, [href])

  const categories = state.status === "success" ? state.data.categories : []
  const shop = state.status === "success" ? state.data.shop : null

  useEffect(() => {
    document.title = `${BRAND_NAME} · ${count.toLocaleString("fa-IR")} 🛒`
    const app = document.querySelector(".app")
    if (app !== null) document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", getComputedStyle(app).getPropertyValue("--color-banner-bg").trim()))
  }, [count, theme])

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
      <Header categories={categories} shop={shop} onCartClick={openPanel} />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <CartPanel open={cartOpen} onClose={closePanel} />
      <Footer categories={categories} shop={shop} />
    </div>
  )
}