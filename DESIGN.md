# <big-o> — design on one page

## 1. What must it do? (requirements)
- A customer can see products which are separated by their category.
- A customer can see offered products that have a discount.
- A customer can see different categories and click to see its products.
- A customer can see which category is selected in the menu.
- A customer can open a page with all the products of one carousel or category (PLP), and the page stays the same after a reload.
- A customer can sort the products of a PLP by price, and the order stays after a reload.
- A customer can click a product name to open its own page, and add the product to the cart there.
- A customer can see out-of-stock label on products which are out of stock.
- A customer can add a product to the cart and see the cart badge count.
- A customer can open the cart panel, change the number of each item, remove an item and see the total.
- The cart stays after a reload.
- A customer can switch between the light and the dark theme, and the theme stays after a reload.
- A customer can use the browser Back and Forward buttons to move between pages.
- A customer can see a "not found" page for a wrong address.
- A customer can see the shop's information from `shop.json` in the footer (about, address, phone, working hours) and the notice in the banner, and "تماس با ما" in the menu scrolls to the footer.
- A customer can see how much time is left for the special offers sale, and hide or show the countdown.
- A customer can search products by name or category from the header, and the search stays after a reload.
- A customer can open a demo checkout page from the cart, see an itemized invoice (discounts and shipping), fill in name, mobile and address, and see a confirmation with a fake order number. Nothing is sent or saved.
- Not now: payments, login, signup.

## 2. Screens and parts
Announcement (the `notice` from `shop.json`) · Header (logo, brand name, slogan, search box with suggestions, theme toggle, cart count) · Navbar (mega-menu, navbar) · Banner (static) · Category list · Product card · Offered carousel (with sale countdown) · Advertise (static) · Product carousel · Product list page (PLP) · Product page · Search page · Checkout page (invoice, form, confirmation) · Not found page · Cart panel (drawer) · Cart item row · Footer (brand, about, address, phone, categories, help, working hours) · Loading skeleton · Empty / error messages.

## 3. Routes
All routes are in `src/App.tsx`. We use TanStack Router with hash history, so the app works on a static host without server settings.

| Address | Page | Where the data comes from |
|---|---|---|
| `#/` | `HomePage` | `useCatalog` (carousels from `home.json`) |
| `#/plp/$carouselId?sort=default\|price` | `PlpPage` | `useCatalog` + `carouselProducts` + `sortProducts` (`carouselId` is a carousel id or a category slug like `dairy`; `sort` is optional) |
| `#/product/$productId` | `ProductPage` | `useCatalog` + `findProduct(products, productId)` |
| `#/search?q=<text>` | `SearchPage` | `useCatalog` + `searchProducts(products, categories, q)` (`q` is optional) |
| `#/checkout` | `CheckoutPage` | `useCatalog` (offers and shop) + the cart items + `buildInvoice(items, offers, shop)` |
| any other address | `NotFound` | no data (`notFoundComponent` of the root route) |

Why the routes are in `App.tsx`: the routes are the map of the whole app, so one file shows all pages at one glance. The pages do not import `App.tsx` (that would be a circular import), so a page reads its param with `useParams({ from: "/plp/$carouselId" })`.
The route table is registered with a `Register` declaration, so TypeScript checks every `Link` (`to` and `params`). A wrong path is a type error, not a broken link in the browser.
The active `Link` gets `aria-current="page"` by itself, we use it to style the selected category.
The old `#slug` anchors do not work with hash routing, so we use `Link` or scroll buttons instead.
The PLP route has `validateSearch`: it turns `?sort` into `"default"` or `"price"` with `toSortOption` (any other value becomes `"default"`), and `PlpPage` reads it with `useSearch` and orders the cards with the pure function `sortProducts` (cheapest final price first). The sort lives in the URL, so Refresh and Back keep it.
`ProductPage` reads its param with `useParams({ from: "/product/$productId" })`. The param is text, so `findProduct` turns it into a number and returns `null` if it is not a valid id.
The search route has `validateSearch` too: it turns `?q` into text with `toSearchQuery` (a number like `?q=123` becomes `"123"`, anything else that is not text becomes `""`). The search form in `SearchBox` (inside `Header`) stops the normal submit and goes to `/search` with `navigate`, and `SearchPage` reads `q` with `useSearch`. The query lives in the URL, so Refresh and Back keep it.
`searchProducts` is a pure function. It normalizes the query and the names with `normalizeText` (trim, lowercase, Arabic ي/ك to Persian ی/ک, Persian and Arabic digits to Latin digits, the half-space to a normal space, repeated spaces to one), and splits the texts into words. It keeps a product when every word of the query is the start of a word in the product name (`سیب` finds `سیب قرمز دماوند`), or is a whole word of its category name (`لبنیات` finds every dairy product, but `شیر` does not find the bread of `نان و شیرینی`). An empty query gives an empty list.

## 4. Component tree
`App` only has the routes. `Layout` is the shell of every page.
```
App (routes only)
└─ Layout
    ├─ Header
    │   ├─ Announcement (`notice`)
    │   ├─ logo (an inline 40×40 SVG basket with a leaf and a blossom, see §13) and brand title (`BRAND_NAME` from `src/brand.ts`, and the `slogan` from `shop.json` under it)
    │   ├─ SearchBox (the search form and its suggestions list; on desktop in the header row, on mobile a full-width row under it)
    │   ├─ ThemeToggle (between the search bar and the cart button)
    │   ├─ "تسویه‌حساب" link to `/checkout`, next to the cart button (from `48rem` up, always shown, even with an empty cart; hidden on mobile because the drawer has the same button)
    │   └─ CategoryNav (the menu; "تماس با ما" is a button that scrolls to the footer)
    ├─ main
    │   └─ Outlet (the current page, see below)
    ├─ CartPanel
    │   └─ CartItemRow
    └─ Footer (`id="contact"`: brand, about, address, phone; categories; help; working hours; copyright)
```
`Layout` passes `shop` (or `null` while loading) to `Header` and `Footer`. The brand name is not data: it is the constant `BRAND_NAME` ("تازه‌چین") in `src/brand.ts`, used in the header title, the logo title, the footer heading, the copyright and `document.title` (`تازه‌چین · N 🛒`). The `name` and `copyright` fields of `shop.json` are not used.
Optional fields: every text field of `shop.json` that we show (`notice`, `slogan`, `about`, `address`, `phone`, `schedule` or `hours`) is optional. A missing field or an empty string (checked with `hasText`) is not shown, and a footer column with nothing in it is not rendered (the working hours column; the first column always has the brand heading). `owner` and `city` are not shown.
Footer details: the phone is a `tel:` link (`telHref`: Persian and Arabic digits become Latin, everything but digits and a leading `+` is removed) and is shown left-to-right in `<bdi dir="ltr">`. The working hours come from `schedule` as lines "days: time" (`scheduleLines`, for example "شنبه تا پنجشنبه: ۸ تا ۲۲"); without a schedule they come from `hours` as "هر روز: open تا close". The help items ("شیوه ارسال", "بازگشت کالا", "پرسش‌های پرتکرار") are plain text, not links, because their links would break the hash router.
Contact link: "تماس با ما" is a `<button>` styled like the menu links (not `href="#..."`, because of the hash router). It closes the mobile menu, calls `scrollIntoView` on the footer (smooth only without `prefers-reduced-motion: reduce`) and moves the focus to the footer (`tabIndex={-1}`, `aria-label="تماس و اطلاعات فروشگاه"`) with `preventScroll`.

Mobile menu closing: the menu is the `#hamburger-menu` checkbox, and the only code that closes it is `closeMobileMenu()` in `src/hooks/mobileMenu.ts` (it unchecks the box). The general rule: an effect in `Layout` closes it on every route change (it watches `useRouterState({ select: (s) => s.location.href })`), so any way to another page closes it: a menu link, a product card, "مشاهده همه", a search suggestion, a footer link, the drawer's "تسویه‌حساب", and the back and forward buttons. Four more callers cover what is not a route change: every `<Link>` in `CategoryNav` has `onClick={closeMobileMenu}` (a tap on the link of the page you are already on, such as "همه دسته‌ها" on the home page), "تماس با ما" (it only scrolls), the search field when it gets the focus, and a second `Layout` effect whenever the cart drawer opens (the header cart and the product page "مشاهده سبد خرید"). Scrolling never closes it. Closing only unchecks the box: it never moves the focus, and it only happens right after a tap or a key press, so it is not counted as layout shift. The header "تسویه‌حساب" link only shows from `48rem` up, where there is no hamburger menu.

Header controls: the hamburger, the theme toggle and the cart are all `block-size: 2rem` pills (`border-radius: 50px`, 1px `--color-border` border, centered in the row; the hamburger is a `2rem` circle, the toggle and the cart have `0.75rem` side padding). The 40px logo is still the tallest item, so the header stays 127.6px on mobile and 137.6px on desktop. The controls and the logo never shrink: the brand title gives way instead. `.title` has `min-inline-size: 0`, and its `h1` and slogan are one line each with `text-overflow: ellipsis` (the ellipsis is on the left, the end side in RTL). Under `48rem` the title has `flex-basis: 0`, because the row wraps (the search box is on its own row) and a wrapping flex row breaks lines before it shrinks items, so a long title would push the hamburger onto a third row. Under `23rem` the space between the controls is `column-gap: 0.25rem` (the gap between the two rows stays `0.5rem`). Checked at 320, 340, 360, 375, 390, 402, 430 and 480px (127.6px) and 1280px (137.6px), in both themes, while the shop data loads, after it loads, and with a long brand and slogan put in by hand: always two rows on mobile (the brand row with the three controls, then the search row). Before, the hamburger wrapped onto a third row (167.6px) at 320px, and at 360px once the slogan came, which was a 0.3385 layout shift on the home page; now the throttled home-page layout shift is 0 at 320, 360, 390, 402 and 430px.

Hidden text and horizontal scroll: `.visually-hidden` is the standard pattern (`1px` box, `padding: 0`, `margin: -1px`, `border: 0`, `overflow: hidden`, `clip-path: inset(50%)`, `white-space: nowrap`), not `opacity: 0`. It stays in the Tab order and the accessibility tree. Before, the hidden search submit button kept its default padding (16px wide) and stuck 6px out of the left edge in RTL, so every page scrolled sideways. As a safety net `.app` has `overflow-x: clip` (never `overflow-x: hidden`, which would break the sticky header; older iOS Safari ignores `clip`, which is fine since the cause is fixed), and `body` has `overflow-wrap: break-word` for long words. Check: a throwaway headless Chrome script compares `scrollWidth` with `clientWidth` and lists elements outside the viewport, at 320, 360, 390 and 430px, on home, search, product, checkout, the empty cart and a search with no results, with everything closed, the menu open, the drawer while it slides in and the drawer open (96 cases): before 96 overflowed by 6px, after 0.
Pages (each one is a file in `src/components/pages/`):
```
HomePage (#/)
├─ Hero
├─ CategoryList
├─ ProductGrid (one for each carousel in home.json, at most 6 cards, with a "مشاهده همه" link)
│   ├─ SaleBox (only on the offers carousel, next to the title)
│   │   └─ SaleCountdown
│   └─ ProductCard (Badge, Price, the name is a link to ProductPage)
└─ Ads

PlpPage (#/plp/$carouselId)
├─ title and a "بازگشت" link
├─ SortLinks ("پیش‌فرض" and "ارزان‌ترین")
├─ ProductCard (many, in a grid)
├─ "not found" message (the carousel does not exist)
└─ "empty" message (the carousel has no products)

ProductPage (#/product/$productId)
├─ Badge (out of stock or discount)
├─ title, unit and Price
├─ action button: "افزودن به سبد خرید", or "ناموجود" (disabled) when out of stock, or "مشاهده سبد خرید" (opens the cart drawer) when all the stock is in the cart
├─ calm green line "همه موجودی این کالا (N عدد) در سبد شماست" (only when all the stock is in the cart)
├─ "محصول پیدا نشد" message (the id is wrong)
└─ link to home

SearchPage (#/search?q=<text>)
├─ title with the query and the result count, and a "بازگشت" link
├─ ProductCard (many, in a grid)
├─ "empty query" message (q is empty)
└─ "no result" message (nothing matches)

CheckoutPage (#/checkout)
├─ DemoNote ("this is a demo shop, nothing is sent or saved")
├─ InvoiceTable (two columns "کالا" and "جمع": one row for each cart item, then subtotal, discount, shipping and payable total in the tfoot, and SavingsNote under the table)
├─ CheckoutForm (a card: name and mobile side by side on desktop, address full width, a hint under the mobile, "ثبت سفارش" on the end side)
├─ "empty cart" message with a link to the products (instead of the invoice and the form)
└─ OrderConfirmation (after a valid submit: heading, DemoNote, the name, the fake order number and the InvoiceTable again)

NotFound (any other address)
└─ message and a link to home
```
`HomePage`, `PlpPage`, `ProductPage` and `SearchPage` show `CatalogMessage` (loading, empty or error) when the data is not ready. Each page passes a `variant` (`home`, `list` or `product`; `SearchPage` uses `list`), and while loading `CatalogMessage` shows `CatalogSkeleton` with that variant. `HomePage` also shows the static `Hero` and `Ads` while the data is not ready, so they do not move when the data comes.
Data goes down with props. Events go up with callback props (`onClose`, `onCartClick`, `onRetry`...).
`Layout`, `Header`, `ProductCard`, `ProductPage`, `CartPanel` and `ThemeToggle` read the stores directly. `CartPanel` reads `add` and `remove` and passes them to `CartItemRow` as `onAdd` and `onRemove` props, with a `canAdd` prop that is `false` when the item is at its stock limit. Each `CartItemRow` gets the product `emoji` (looked up in the catalog by id, empty while the catalog loads) and its `line` from `invoiceLines` (discount percent and final unit price): it shows the emoji in a small soft circle, the name, a discount badge when discounted, the final unit price with the old price crossed out, and the quantity controls. `CartFooter` sticks to the bottom of the drawer (a flex column with `min-block-size: 100%`, `margin-block-start: auto` and `position: sticky`): the total, `SavingsNote` and a full-width "تسویه‌حساب" link to `/checkout` that also closes the drawer. The footer is hidden when the cart is empty.

Cart drawer accessibility: `CartPanel` is `role="dialog"` with `aria-modal="true"` and the name from its title (`aria-labelledby="cart-title"`). `useFocusTrap` moves the focus to the first button when the drawer opens, keeps Tab and Shift+Tab inside it, and gives the focus back to the element that opened it (the cart button) when it closes. Escape closes the drawer. The cart total has `aria-live="polite"`, and `Header` has a visually hidden `aria-live="polite"` text ("۳ کالا در سبد خرید") next to the badge, so screen readers hear the new count.

## 5. State
Zustand is used for what many components need. The Router keeps the current page. Everything else is local State.

### Stores
| Store | Defined in | What it holds | Who changes it | Where it is saved |
|---|---|---|---|---|
| `useThemeStore` | `src/hooks/useThemeStore.ts` | `theme`, `toggle` | `ThemeToggle` | localStorage (`big-o-theme`), by `persist` |
| `useCartStore` | `src/hooks/useCartStore.ts` | `items`, `add(product, limit)`, `remove`, `fitToStock(limitOf)`, `clear` | `ProductCard`, `ProductPage`, `CartItemRow` (`add`, `remove`), `Layout` (`fitToStock`), `CheckoutPage` (`clear`) | localStorage (`big-o-cart`), by `subscribe` |
| `useCartPanelStore` | `src/hooks/useCartPanelStore.ts` | `open`, `openPanel`, `closePanel` | `Layout` (passes `openPanel` to `Header` and `closePanel` to `CartPanel`), `ProductPage` ("مشاهده سبد خرید" calls `openPanel`) | memory |
| `useCatalogStore` | `src/hooks/useCatalog.ts` (not exported, read through `useCatalog`) | `state`, `requested`, `load`, `retry` | the effect in `useCatalog` (`load`), the Retry button in `CatalogMessage` (`retry`) | memory |

### State
| State | Owner | Who changes it | Where it is stored |
|---|---|---|---|
| `items` (cart) | `useCartStore` | `add` (from `ProductCard`, `ProductPage`, and from `CartItemRow` through `CartPanel` props), `remove` (from `CartItemRow` through `CartPanel` props), `fitToStock` (from `Layout` when the catalog loads) | localStorage (`storage/`), saved with `subscribe` |
| `theme` | `useThemeStore` | `toggle` (from `ThemeToggle`) | localStorage (`big-o-theme`), saved by the `persist` middleware |
| `state` (LoadState) | `useCatalogStore` | `load` (when the response comes), and `retry` (sets `loading`) | memory |
| `requested` (a load was started) | `useCatalogStore` | `load` sets it to `true`, `retry` sets it back to `false` before it loads again | memory |
| current page | the Router | `Link`, Back / Forward buttons | URL (hash) |
| `sort` (PLP order) | the Router (search param) | the links in `SortLinks`, Back / Forward buttons | URL (`?sort=price`) |
| `q` (search text) | the Router (search param) | the search form in `SearchBox` (`navigate`), Back / Forward buttons | URL (`#/search?q=...`) |
| `text` (what is typed) | `SearchBox` | the input (`onChange`) | memory |
| `active` (highlighted suggestion, `-1` = none) | `SearchBox` | Arrow Up / Down, reset to `-1` when typing or closing | memory |
| `openAt` (the address where the list was opened) | `SearchBox` | typing or Arrow Down opens it; Escape, blur, submit and choosing a row set it to `null` | memory |
| `values`, `errors` (checkout form) | `CheckoutForm` | the inputs (`onChange`), and `validateCheckout` on submit | memory only, never localStorage |
| `order` (order number, name and invoice after a valid submit) | `CheckoutPage` | the valid submit of `CheckoutForm` (`onConfirm`) | memory only, gone after leaving the page |
| `open` (cart drawer) | `useCartPanelStore` | `Header` and the "مشاهده سبد خرید" button of `ProductPage` open it, `CartPanel` closes it | memory |
| `open` (countdown shown) | `SaleBox` | the show/hide button in `SaleBox` | memory |
| `left` (seconds left) | `SaleCountdown` | the interval in its effect, one less every second | memory (starts again from 10 minutes on every mount) |

Why Zustand and not Context + reducer: the cart and the theme are used in places far from each other (`Header`, `CartPanel`, `ProductCard`, `Layout`). With a Context, every component that reads it renders again when any value in it changes. With Zustand a component uses a selector (`useCartStore((s) => s.items)`) and renders again only when that value changes. Also there is no Provider to write, and the actions (`add`, `remove`, `toggle`) are the same function in every render.
The catalog is in a store too: `Layout` and the page both need it, and with one store they read the same copy, so the JSON files are fetched only once.
Why selectors: `useThemeStore()` gives the whole store, so the component renders again for any change in it. `useThemeStore((s) => s.theme)` gives one primitive value, so it renders again only when the theme changes.

`open` and `left` are local State: only `SaleBox` and `SaleCountdown` use them, so they do not go up. The open state of the cart drawer is in a small store (`useCartPanelStore`), not in `Layout`: `ProductPage` must open the drawer too, and a page cannot get props from `Layout` through the `Outlet`. `text`, `active` and `openAt` are local State in `SearchBox`, because no other component needs them.

### Search suggestions (`SearchBox`)
- While the user types, `SearchBox` shows up to 5 products from `searchProducts` on the catalog that is already in memory (`useCatalog`, no new fetch, no debounce). In-stock products come first and the order stays the same otherwise (a stable sort in `SearchBox`, so `SearchPage` keeps the order of `searchProducts`). Each row shows the emoji on the start side, the name with the `Price` under it (the bold final price, then the crossed-out old price next to it), and "ناموجود" on the end side when the product is out of stock. Out-of-stock rows use the muted text color (not opacity, so the contrast stays AA) and can still be chosen. The last row "دیدن همه نتایج" goes to `/search?q=<text>`. With no match there is one "نتیجه‌ای پیدا نشد" row.
- The list is open only when the catalog is loaded, the text is not empty and `openAt` is the current address. So a new address (any navigation) closes it without an effect. Submit and choosing a row also close it, even when the address does not change.
- Keys: Arrow Down / Up move the highlight (it wraps around), Escape closes the list (with `preventDefault`, so the browser does not clear the text), Enter on a highlighted row opens it, and Enter with no highlight submits the form (`/search?q=<text>`). A click on a row opens it; the list stops `mousedown`, so the input does not lose focus before the click. When the focus leaves the form (a click outside or Tab), the list closes.
- While the catalog is loading or failed, the list does not open, but Enter still goes to `/search`.
- Sizes: every row is at least 44px high with a thin divider between rows, so all rows have the same height. The list has exactly the width of the search input (`inline-size: 100%` from `inset-inline-start: 0`), so its edges line up with the input on desktop and on mobile. Its height is at most `min(24rem, 50vh)` and it scrolls inside; an effect scrolls the highlighted row into view (`scrollIntoView({ block: "nearest" })`). The list is `position: absolute`, so opening it never moves the page.
- Mobile (under `48rem`): the header row wraps, and the same `SearchBox` is a full-width row under the logo, the title and the buttons. The input is at least 44px high there. The input font size is `1rem` (16px), so iOS does not zoom in. The search row is in the header from the first paint (it does not wait for data), so it does not cause layout shift. `scroll-padding-block-start` is `9rem` on mobile because the sticky header is taller.
- Accessibility: the input has `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"` and `aria-activedescendant` (the id of the highlighted row). The list is `role="listbox"`, every row is `role="option"` with an id and `aria-selected`. The "no result" row has `aria-disabled="true"` and the arrows skip it. A visually hidden `aria-live="polite"` text says how many results there are. The label "جستجو در محصولات" stays. Hover is CSS only (`:hover`).
The countdown effect has `[]` deps: it starts a `setInterval` on mount and stops it with `clearInterval` in the cleanup, so after the countdown is hidden (unmount) the interval does not run anymore.

These values are **not** State, we calculate them in every render:
- `count` (number of items in the cart, `cartCount`) and the cart total: calculated from `items`.
- `categories` and `shopName`: calculated from `state`.
- the products of a carousel or category (`carouselProducts`): calculated from the route param and `state`.
- the sorted list of the PLP (`sortProducts`): calculated from these products and `sort`.
- the product of the product page (`findProduct`): calculated from the route param and `state`.

Why: if we keep a second copy in State, it can go out of sync with the original (for example `items` changes but `total` does not). One source of truth, everything else is calculated.

## 6. Data (types.ts)
Product, Category, Stock, Offer, Shop, Carousel, CartItem (id, name, price, qty).
Also types for the page: CardInfo (offer label, percent, final price and inStock of one card), CartProduct (the fields of a product that the cart needs, so both a Product and a CartItem can be added), Catalog (the data of all files together), Theme, SortOption (`"default"` or `"price"`) and LoadState<T> (loading, success with `data`, empty or error).
`Carousel` is a Union: a carousel has either `source: "offers"` or a `categoryId`, never both.

## 7. Where does each piece live?
- Server: Product, Category, Stock, Offer, Shop, Carousel
- Client state: the `Catalog` and the load status (in `state` of `useCatalogStore`, shared by every `useCatalog` call), the cart items (in `useCartStore`), the theme (in `useThemeStore`) and the cart panel open flag (in `Layout`).
- localStorage: cart items (id, name, price, qty) only (key `big-o-cart`), and the theme (key `big-o-theme`)
- URL: the current page (`#/`, `#/plp/<id>`, `#/product/<id>` or `#/search`), the PLP sort (`?sort=price`) and the search text (`?q=...`), so Refresh and Back / Forward work.

## 8. API (what we fetch, and when)
All files are fetched together with `Promise.all` once, when the first component that uses `useCatalog` mounts (its effect calls `load`, and `load` calls `loadShopState`). The app only reads, it never writes.
The base address comes from `VITE_API_URL` (`/api` in dev, `../../api` in production).
- `categories.json` → `Category[]`
- `products.json` → `Product[]`
- `offers.json` → `Offer[]`
- `shop.json` → `Shop` (only `deliveryFee`, `freeDeliveryOver` and `currency` are required; the text fields are optional, and bad `schedule` entries are removed with `isShopSchedule`)
- `stock.json` → `Stock` (`items[productId]` is how many are left; `stockLeft(stock, id)` in `catalog/cardInfo.ts` reads it, and `0` means out of stock)
- `home.json` → the carousels of the home page (`Carousel[]`)

Every file is checked by a guard (`isProduct`, `isShop`, `isCarousel`, ...) before we use it. Bad items in a list are removed (`keepValidData`), and a bad `shop.json`, `stock.json` or `home.json` is an error.
`load` checks `requested` first and sets it to `true` before the fetch starts. So when `Layout` and the page mount together, or React StrictMode runs the effect two times, only the first call fetches and the others do nothing.
The Retry button calls `retry`. It works only in the error state: it sets `loading`, sets `requested` back to `false` and calls `load`, so the files are fetched again and every component (the page, the menu and the footer) gets the new result.
The store lives as long as the app, so there is no cleanup: a response always goes to the one shared `state`.

## 9. States of each screen
Every page checks `state.status` first, and shows `CatalogMessage` if the status is not `success`:
- loading: `CatalogSkeleton`, grey boxes with the same CSS classes and sizes as the real content (categories and carousels on the home page, the grid on the PLP, the product box on the product page), so nothing moves when the data comes (less layout shift, CLS). A hidden "در حال بارگذاری..." text with `role="status"` is for screen readers. The footer categories list has a `min-height`, so the footer does not grow when the categories come. The banner text and the header slogan have a reserved one-line height (`min-block-size: 1.5em`), so the header does not change height when they come, and while loading the footer columns for the shop info and the working hours have a reserved `min-block-size` (`footer-loading`): `6.34rem` and `4.625rem`, measured with the real shop data at 320, 360 and 390px (101.4px and 74px at every width; from `48rem` up the footer row is already fixed by the categories list).
- Footer position: `.app` is a flex column with `min-block-size: 100svh`, and `main` grows (`flex: 1 0 auto`, `align-content: start`, so its grid rows do not stretch). `main` also has `min-block-size: calc(100svh - 7.9rem)` (`8.5rem` from `48rem` up), a little less than the smallest header (127.6px mobile, 137.6px desktop). So the footer always starts just below the first screen, while loading and after, on short and long pages: a skeleton that turns into a short or long page, or a footer that fills in late, can never move anything that is visible. The mobile footer is about 648px tall, so a sticky footer alone was not enough. Short pages (empty cart, search with no results, a short product page) show empty space before the footer; long pages look the same as before.
- Layout shift, measured with a throttled headless Chrome script (Slow 4G 150ms / 1.6 Mbps, CPU 4×, 390×844, through the DevTools Protocol): before / after, `/#/checkout` with items 0.2338 / 0, empty cart 0.2968 / 0, search with no results 0.7011 / 0, product page 0.0109 / 0, home 0 / 0. Before, the moved element was always `footer#contact`.
- success: the page (hero, categories, carousels, product cards, the PLP grid, or the product page)
- empty: a message "محصولی یافت نشد."
- error: a "بارگذاری اطلاعات ممکن نشد." message with the reason, and a "تلاش دوباره" (Retry) button

`PlpPage` has one more case. `carouselProducts` returns `null` when the carousel id and the category slug do not exist (`#/plp/nothing`), and an empty list `[]` when it exists but has no products. `null` shows "این فهرست پیدا نشد." with a link to home, `[]` shows "محصولی در این فهرست نیست.". On `HomePage`, `null` becomes `[]` (an empty grid), not a crash.
`ProductPage` has one more case. `findProduct` returns `null` when the id in the URL is not a number or no product has it (`#/product/abc`), and the page shows "محصول پیدا نشد" with a link home.
`SearchPage` has two more cases. When `q` is empty (or only spaces), it shows "برای جست‌وجو، نام یک محصول یا دسته را بنویسید." with a link home. When nothing matches, it shows "محصولی با این عبارت پیدا نشد. عبارت دیگری را امتحان کنید.".
A wrong address (`#/nowhere`) shows `NotFound`.

The cart panel shows a message when the cart is empty. Every product card has a `key`.
The cart total in the drawer comes from `linesTotal(invoiceLines(...))` and the savings from `linesSavings`, the same functions `buildInvoice` uses for `itemsTotal` and `discount`, so the drawer and the invoice always agree. While the catalog is not loaded (the discounts are not known yet), the drawer shows "در حال محاسبه..." instead of a total.

`CheckoutPage` has these states:
- empty cart: "سبد خرید شما خالی است. اول چند کالا به سبد اضافه کنید." with a link to the products. This is checked first, before the catalog: it does not need any data, so it shows from the first paint without a skeleton.
- loading or error of the catalog: `CatalogMessage` (the `product` skeleton while loading, Retry on error).
- form: the demo note, the invoice and the form. `validateCheckout` checks the name (at least 2 characters), the mobile (after Persian and Arabic digits become Latin and spaces and dashes are removed, it must be `09` and 9 more digits, 11 in all) and the address (at least 10 characters). An invalid field gets `aria-invalid="true"`, an error under it linked with `aria-describedby`, and on a failed submit the focus moves to the first invalid field. Every field has a label; the mobile has `inputMode="tel"` and `dir="ltr"`, and the fields have `autoComplete` (`name`, `tel`, `street-address`). The error text uses the normal text color with a red side line and the invalid input gets a red border, so the message does not depend on reading red text.
- confirmed: after a valid submit, the page keeps the order number, the name and a copy of the invoice in its State, clears the cart (`clear`), and shows `OrderConfirmation`. It scrolls to the top and moves the focus to its heading (`tabIndex={-1}`).

Invoice and shipping (`buildInvoice`): every line has the unit price, the discount percent from `offers.json` (0 if none), the unit price after the discount (`finalPrice`, the same rounding as the cards) and the line total. `subtotal` is the sum before discounts, `discount` is what the customer saves, `itemsTotal` is the sum after discounts, and `payable` is `itemsTotal + shipping`. Shipping is free only when `itemsTotal` is strictly greater than `freeDeliveryOver` from `shop.json` (exactly equal is not free); otherwise it is `deliveryFee` from `shop.json`. An empty cart has no shipping.
Invoice look: a real `<table>` with a caption and two columns. The first cell of a line stacks the name, a discount badge and "N × final unit price" with the old price crossed out; the second cell is the line total (end-aligned, tabular numbers, no wrapping). The tfoot rows have the same height and a thin divider; free shipping is a green "رایگان"; the payable row is bigger and bold. `SavingsNote` shows "سود شما از این خرید: X تومان" in green only when the discount is above 0 (in the invoice and in the drawer footer). The checkout and the confirmation share one centered container (`max-width: 46rem`), with a bigger title and the demo note under it.
The mobile field has a hint "مثلاً ۰۹۱۲۳۴۵۶۷۸۹" under it; `aria-describedby` points to the hint, and to the error too when there is one.

Stock limit: a product can never be in the cart more times than its stock. `addToCart(cart, product, limit)` does nothing when `canAdd` is `false`, so an out-of-stock product (limit `0`) cannot be added at all. When the limit is reached, the + buttons of the card and the cart row are disabled, their hidden labels say "همه موجودی این کالا در سبد خرید شما است", and a small gray line (`--color-text-muted`) shows "اتمام موجودی · N عدد", where N is the remaining stock in Persian digits. The product page does not show a disabled button: its action button becomes an active "مشاهده سبد خرید" that opens the cart drawer, with a calm green line (`--color-primary`) under it: "همه موجودی این کالا (N عدد) در سبد شماست". The stock cap never uses red: red (`--color-sale`) is only for discounts, errors and "ناموجود" (zero stock).
The product page action button is as wide as its text on desktop (at least 44px high, with side padding) and full width on mobile (under `48rem`), in all its states. Before the catalog is loaded, the limit in the cart panel is `0`, so its + buttons are disabled.
A cart saved before can have more than the stock now. When the catalog loads, `Layout` calls `fitToStock`: every quantity is cut down to the stock, and items with no stock are removed. This happens without a message.
If a carousel has only one product, that card gets only `first-<id>`, not `last-<id>` (the first one wins).

## 10. Folders
Imports only go down: main → App → pages → components → hooks → checkout → logic / data → types, brand.
- `src/types.ts` — types: the models, imports nothing
- `src/brand.ts` — front-end constants: `BRAND_NAME`; imports nothing
- `src/api/` — data: reads the JSON files (`getData`), turns the result into a LoadState (`loadShopState`) and checks the data with guards (`guards`, `shopGuards`)
- `src/storage/` — data: saves and reads the cart items in localStorage
- `src/cart/` — logic: pure functions that return a new cart (`addToCart` with a stock limit, `decreaseItem`, `fitCartToStock`), the checks `cartQty` and `canAdd`, and `cartCount`
- `src/catalog/` — logic: filters products, final price, card info (with `stockLeft`), `carouselProducts`, `findProduct`, `sortProducts` / `toSortOption`, `searchProducts` / `normalizeText` / `toSearchQuery`, `toLatinDigits` (`digits.ts`, used by the search, the checkout and the phone link), and `hasText` / `telHref` / `scheduleLines` (`shopInfo.ts`, the shop texts for the header and the footer)
- `src/checkout/` — logic: `invoice.ts` (`invoiceLines`, `linesTotal`, `linesSavings`, `shippingFee`, `buildInvoice`), `validateCheckout.ts` (`validateCheckout`, `normalizeMobile`) and `orderNumber.ts` (`makeOrderNumber`). Pure functions, no React, no storage, no fetch; they use `catalog` (`finalPrice`, `toLatinDigits`) and `types`
- `src/hooks/` — Zustand stores, `useCatalog` and small DOM hooks: `useCatalog` (load state and retry, from the `useCatalogStore` store in the same file), `useCartStore` and `useThemeStore` (Zustand stores), and `useFocusTrap` (keeps the focus inside the cart drawer). The stores use `storage`, `cart`, and `useCatalog` uses `api`
- `src/components/` — ui: React components, `Layout` and the small parts
- `src/components/pages/` — one file for each route: `HomePage`, `PlpPage`, `ProductPage`, `SearchPage`, `CheckoutPage`, `NotFound` (each at most 70 lines)
- `src/App.tsx` — only the routes
- `src/main.tsx` — mounts `App`

## 11. Security
- Everything that reaches the browser is public (the code, the JSON files and the `VITE_` variables). We do not put secrets in `VITE_` variables.
- The checkout is a demo. The name, mobile and address stay only in React State (`CheckoutForm` and `CheckoutPage`): they are never saved to localStorage and never sent with `fetch`, and they are gone when you leave the page. The page says this in a visible note.
- We keep the cart items in localStorage. The user can change them, so we check every item with `isCartItem` when we read it, and the final price of the cart must be calculated by the server.
- JSON data is checked with guards before we use it.
- React escapes the texts by default. We never use `dangerouslySetInnerHTML`.

## 12. Known limits
- After an error the catalog is not loaded again by itself when you go to another page: you have to press Retry (or refresh).
- The skeleton uses fixed counts (7 categories, 2 home carousels, 6 cards) and the footer list `min-height` fits 7 categories. If the data gets more items, a small layout shift can come back.
- The help items in the footer are plain text for now; they have no pages yet.
- If a shop text field is missing after loading, its reserved space is removed, so the footer can get a little shorter at that moment.

## 13. Colors and logo
Theme "sage and blush". Every color is a token in one of two blocks in `style.css`: `:root` (light) and `.app[data-theme="dark"]` (dark). Style rules never hard-code a color (also a rule in AGENTS.md). The dark theme is not an inverted light theme: it uses a lighter sage with dark text on it, green-black surfaces and a toned-down blush.

| token | light | dark | used for |
|---|---|---|---|
| `--color-primary` / `--color-primary-bg` | `#4F6F5A` | `#9CC3A6` | links, active nav, the logo, and only buttons and small controls (dark text on them in dark) |
| `--color-banner-bg` / `--color-on-banner` | `#4F6F5A` / `#FFFFFF` | `#2B4034` / `#E6EDE8` | big surfaces: the announcement bar, the hero and the wide "دیدن محصولات" pill; deep and calm in dark, never the light sage |
| `--color-banner-edge` | `#4F6F5A` | `#7FA58A` | 1px inset edge of the "دیدن محصولات" pill (same as the fill in light, so light is unchanged) |
| `--color-on-primary` | `#FFFFFF` | `#13201A` | text on primary buttons |
| `--color-primary-soft` | `#E4EDE6` | `#22322A` | soft surfaces, the demo note, the selected suggestion, the payable row |
| `--color-offers-band` | `#FCF1EE` | `#16201A` | the background band of the "پیشنهاد ویژه امروز" section only (in dark: a sage surface just lighter than the page) |
| `--color-offers-edge` | `#FCF1EE` | `#664750` | a 1px inset dusty-rose edge of the offers band (same as the band in light, so it is invisible there) |
| `--color-hero-muted` | `#E9F1EB` | `#C3D3C8` | the hero paragraph (on `--color-banner-bg`) |
| `--color-accent` / `--color-on-accent` | `#F6DDD8` / `#7A2E24` | `#5A3631` / `#F6D5CE` | small accents only: the cart count, the selected sort chip, the hero pill |
| `--color-accent-edge` | `#F6DDD8` | `#E0907F` | 1px inset edge of the hero blush pill (same as the fill in light) |
| `--color-blossom` | `#C46A5D` | `#E0907F` | the logo blossom and the border of blush accents |
| `--color-page-bg` / `--color-surface` | `#FBF8F5` / `#FFFFFF` | `#111814` / `#19231D` | page and cards |
| `--color-text` / `--color-text-muted` | `#1F2A24` / `#5E6B63` | `#E6EDE8` / `#A5B2A9` | text |
| `--color-border` / `--color-control-border` | `#E8E0D9` / `#76837A` | `#2F3D34` / `#6E7F73` | dividers / borders of small buttons (3:1) |
| `--color-sale` / `--color-on-sale` | `#B0391F` / `#FFFFFF` | `#F08C76` / `#1C110E` | only discounts, errors and "ناموجود" |
| `--color-footer-bg`, `-heading`, `--color-text-footer`, `--color-footer-link`, `-border` | deep sage `#24352B` | `#0B110D` | the footer |
| `--color-inverse-bg` / `--color-inverse-text` | dark / white | light / dark | the skip link and the "ناموجود" badge |
| `--color-disabled-bg` / `--color-disabled-text` | `#D8D4CF` / `#4A524D` | `#2E3A32` / `#A3AEA6` | disabled buttons |
| `--color-overlay`, `--color-shadow` | | | the drawer backdrop and the shadows |
| `--tint-*` | light warm tints (red `#F8E1DB`, blue `#E3ECF4`, yellow `#F6EED8`, green `#E4EDE6`, pink `#F6E3E1`, purple `#ECE7F1`) | the same brand family, low saturation with a sage cast: green `#22342A` (sage), blue `#1E3330` (teal sage), yellow `#2F3225` (sandy sage), purple `#282F2C` (grey sage), and two dusty rose tints, red `#3A2D33` and pink `#392D34` (no brown, maroon or navy) | category tiles, emoji backgrounds, ads, the side card, the countdown pill and the error message |

Big surfaces vs buttons: big areas (the announcement bar, the hero, the wide side-card pill) use `--color-banner-bg`, never `--color-primary-bg`, so the dark theme has no large bright areas. Dark palette family: the dark theme keeps the light theme's sage, blush and cream family. It was chosen from two candidates rendered side by side (calm sage only, or sage plus dusty rose) as a mix: the tints of the second, with the two blush tints moved toward rose/mauve (more blue), and the offers band of the first (`#16201A`, sage, just lighter than the page) with a dusty-rose inset edge (`--color-offers-edge`, a `box-shadow`, so no size change). The countdown pill and the error message stay on the faint rose `--tint-red`; their red text and red border pass. Emoji (for example the red tomato and apple) stay clear on every tint. The two pills on these surfaces get an inset `box-shadow` edge (not a border, so their size does not change) because in dark their fills are close to the background (hero pill 1.06, side pill 1.17); the edges reach 4.49 and 4.73.
Restraint: sage is the main color; blush is only for small accents and never paints big areas. The cart count is blush with dark blush text and a 1px `--color-blossom` border, because the blush fill alone is under 3:1 against the cart button.

Offers band: only the offers carousel on the home page (`ProductGrid` with `highlighted`, set when the carousel has `source: "offers"`) gets the class `offers-band`: a `--color-offers-band` background, rounded corners and `0.75rem` padding. No other section gets it. The band has `margin-block: -0.75rem`, the same size as its block padding, so the section keeps the same height as before and as the skeleton (no layout shift). On the band, the arrow buttons and the "پنهان کردن" button use `--color-control-border` (3.58 light / 3.70 dark against the band). The carousel arrows are inline SVGs with `currentColor` (`--color-text`), not `<img>` files, so they are visible in the dark theme too.

Carousel card width (minimum peek): one rule for every product carousel, so a scroller always shows part of the next card. The fixed width (`11rem`, `13.5rem` from `48rem` up) is the maximum. The scroller has `container-type: inline-size`, and with `W = 100cqi`, `k` = the number of full cards that fit (`floor((W + gap) / (fixed + gap))`), the card width is `min(fixed, (W - k × gap) / (k + 0.3))`, rounded down to a whole pixel (so the arrows can reach the last card exactly). When the next card already shows 30% or more, the fixed width stays; otherwise the cards shrink a little so exactly 30% of it shows. `k` is a number, but a length divided by a length needs typed arithmetic, which iOS Safari does not have, so `k` is computed as `tan(atan2(round(down, 100cqi + 1rem, fixed + 1rem), fixed + 1rem))`. It relies on container units (iOS Safari 16, Chrome 105), `round()` (Safari 15.4, Chrome 125, Firefox 118) and `atan2()`/`tan()` (Safari 15.4, Chrome 111). The values are written out without `var()`, after a plain `width: 11rem`, so a browser without one of these drops the declaration and keeps the fixed width (today's look). On the band, the scroller reaches the band's edge: `margin-inline: calc(1px - 0.75rem)` with the same `padding-inline` and `scroll-padding-inline`, so the first card still lines up with the title, snapping still uses that line, and the 1px edge line stays visible. Peek of the next card (left side, RTL), before → after: 320px offers 80 → 91px, plain 104px (cards stay 176px up to 390px); 402px plain 0 → 46px (cards 176 → 150px); 430px offers 0 → 57px (176 → 152px), plain 22 → 50px (162px); 768px offers 24 → 74px (216 → 203px), plain 48 → 66px (210px); 1280px offers 16 → 77px (206px), plain 40 → 65px (211px). Narrower cards are also shorter (the image is square), and the skeleton uses the same classes, so there is no layout shift. The arrows jump to the first or the last card (`scrollIntoView`), they do not move by one card.
Header "تسویه‌حساب": from `48rem` up it has the same height as the theme toggle (both `block-size: 2rem`), a `0.75rem` font and `0.75rem` side padding, and stays filled (`--color-primary-bg`).

Contrast: a throwaway Node script (outside the project) reads both token blocks and checks every text/background pair the UI uses, in both themes: normal text at least 4.5:1, large text, borders and focus rings at least 3:1. All required pairs pass (the base pairs, the big surfaces: bar, hero title and pill text 5.59 / 9.36, hero paragraph 4.86 / 7.14, and the offers band: text 13.40 / 14.23, muted text 5.04 / 7.69, the "مشاهده همه" link 5.05 / 8.68, red on the band 5.49 / 7.03, the countdown text on its pill 4.86 / 5.76, discount badges 6.09 / 7.67, the borders of the arrows and the toggle 3.58 / 3.94; on the dark tints: text 11.01–11.51, muted text about 5.95, the countdown and error red 5.44, discount badges against every image tint 5.44–5.69, focus rings 11.0). The lowest are muted text on the soft sage (4.67 light), primary on the soft sage (4.68 light), the sale red on its tint (4.86 light) and the hero paragraph (4.86 light); the blossom is 3.77 on the surface and 3.57 on the page in light (6.51 and 7.27 in dark), and 3.15 against the cart button as the badge border. No opacity on text: no element that contains text may have `opacity` below 1, itself or through an ancestor, because opacity lowers the real contrast (Lighthouse flagged the "ناموجود" badge when the whole out-of-stock card had `opacity: 0.55`). An out-of-stock card now fades only its image area (`.out-of-stock .product-img`: `filter: grayscale(1)` and `opacity: 0.55`, emoji only, `aria-hidden`); the name, the unit, the price and the "ناموجود" badge (a sibling of the image, 14.84 / 15.15) keep full contrast. The other `opacity` rules are allowed: the closed `.mega-menu` (also `visibility: hidden`), and the skeleton pulse (placeholders with no text, `aria-hidden`). Disabled and hover states use color tokens, not opacity. Check: a throwaway headless Chrome script (outside the project) opens the home page, a product list page, a product page, the checkout with items and a search page in both themes, walks every visible text node, and multiplies the computed `opacity` of the node and all its ancestors (screen-reader-only and hidden text is skipped). The only text under opacity below 1 is the decorative emoji of an out-of-stock card.

Logo: an original inline SVG in `Header` (40×40, the same size as before, so the header height does not change): a basket with a handle and two weave bands, a leaf and a five-petal blossom. The basket, the handle and the leaf use `currentColor` (`.logo` is `--color-primary`), the blossom uses `.logo-blossom` (`--color-blossom`) and the cut-outs use `.logo-cut` (`--color-surface`), so it follows the theme. The SVG keeps `role="img"` and its `<title>` with `BRAND_NAME`.
Favicon (`public/favicon.svg`): a simpler version with fixed colors: a white leaf and a blush blossom on a rounded sage square.
`theme-color`: `index.html` has two metas (`prefers-color-scheme` light `#4F6F5A`, dark `#2B4034`) for the first paint, and the `document.title` effect in `Layout` sets both to the current `--color-banner-bg` when the theme toggle changes, so the browser bar matches the announcement bar.
Font: Vazirmatn, self-hosted as one variable file `public/fonts/Vazirmatn-Variable.woff2` (weights 100–900, about 109 KB), under the SIL Open Font License 1.1 (`public/fonts/OFL.txt`). No request goes to a font service. One `@font-face` with `font-weight: 100 900` and `font-display: swap`: the text shows at once in the fallback and swaps to Vazirmatn when it is ready, instead of being invisible while the font loads. `index.html` preloads the file (`./fonts/…`), and the CSS points to the same file (Vite writes it as `../fonts/…` from `assets/`), so the browser downloads it once; both paths are relative, so they work with `base: "./"` and the hash router.
Fallback: the token `--font-family` is `"Vazirmatn", "Vazirmatn Fallback", system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif`. "Vazirmatn Fallback" is a `local()` font (Tahoma, Segoe UI or Arial) with Vazirmatn's vertical metrics (`ascent-override: 102.54%`, `descent-override: 53.71%`, `line-gap-override: 0%`), so the swap does not change line heights. There is no `size-adjust`: glyph widths differ for each system font, so lines can still rewrap a little when the font swaps. `body` uses the token, and `button, input, textarea, select { font: inherit; }` makes the form controls use it too.
Line heights: no element keeps `line-height: normal`. `--line-height-compact` (1.25) is set on `body` for fixed-size elements (header, buttons, pills, badges, inputs, cards), and `--line-height-text` (1.6) is used for paragraphs (the hero and side card paragraphs, the footer text, the product page text, the address textarea). Two explicit values keep the header height exactly as before the font: the desktop search input (1.15, so it stays under the 40px logo) and the menu links (1.3125, 21px). Measured with headless Chrome at 1280px and 390px: the header is 137.6px on desktop and 127.6px on mobile, as before; most elements got 0.5–2.5px shorter.
Characters: Vazirmatn has Persian, Arabic and Latin digits, the Persian thousands separator `٬`, `٪`, `×`, `−`, `—`, `·`, `©` and ZWNJ. `↑` ("بازگشت به بالا"), `⏱` (countdown) and the emoji come from the fallback and system emoji fonts.
