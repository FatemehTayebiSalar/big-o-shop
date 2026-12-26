import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import type { SearchSchemaInput } from "@tanstack/react-router"
import Layout from "./components/Layout"
import CheckoutPage from "./components/pages/CheckoutPage"
import HomePage from "./components/pages/HomePage"
import NotFound from "./components/pages/NotFound"
import PlpPage from "./components/pages/PlpPage"
import ProductPage from "./components/pages/ProductPage"
import SearchPage from "./components/pages/SearchPage"
import { toSearchQuery } from "./catalog/searchProducts"
import { toSortOption } from "./catalog/sortProducts"
import type { SortOption } from "./types"

// What a Link may send: sort is optional and can be anything (it comes from the URL)
type PlpSearchInput = { sort?: unknown } & SearchSchemaInput
// What the page gets after validateSearch: always a valid sort
type PlpSearch = { sort: SortOption }
type SearchPageInput = { q?: unknown } & SearchSchemaInput
type SearchPageSearch = { q: string }

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFound })
const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: HomePage })
const plpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/plp/$carouselId",
  // ?sort=price is checked here, so a wrong value in the URL becomes "default"
  validateSearch: (search: PlpSearchInput): PlpSearch => ({ sort: toSortOption(search.sort) }),
  component: PlpPage,
})
const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/product/$productId",
  component: ProductPage,
})
const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  validateSearch: (search: SearchPageInput): SearchPageSearch => ({ q: toSearchQuery(search.q) }),
  component: SearchPage,
})

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/checkout",
  component: CheckoutPage,
})

const routeTree = rootRoute.addChildren([homeRoute, plpRoute, productRoute, searchRoute, checkoutRoute])
const router = createRouter({ routeTree, history: createHashHistory() })

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

export default function App() {
  return <RouterProvider router={router} />
}