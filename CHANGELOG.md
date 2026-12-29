# Changelog

## [1.1.2] - 2026-12-29

### Changed
- The hamburger, theme toggle and cart buttons in the header share the same 2rem height and pill shape, and the header stays on two rows at every phone width

### Fixed
- Horizontal scroll on mobile caused by the hidden search submit button (6px overflow on every page)
- The mobile menu stayed open after navigating to another page or opening the cart (it now closes on every route change)
- Product carousels, including the offers band, now always show at least 30% of the next card so they look scrollable

## [1.1.1] - 2026-12-27

### Changed
- Short pages keep the footer below the first screen to avoid layout shift
- The live address is now tazechin.vercel.app

### Fixed
- Out-of-stock cards faded their text and failed contrast (only the image is faded now, the text stays readable)
- The footer shifted the layout while loading on the checkout, search and product pages

## [1.1.0] - 2026-12-27

### Added
- Product search with live suggestions, on desktop and mobile
- Demo checkout with an itemized invoice and form validation
- Checkout buttons in the header and the cart drawer
- Stock cap for cart quantities
- Accessible cart drawer (focus trap, Esc, aria-modal)
- Shop data from the API in the header and footer
- A contact link that scrolls to the footer
- Self-hosted Vazirmatn font
- A blush band behind today's offers
- The product page "مشاهده سبد خرید" button when the stock cap is reached

### Changed
- New brand "تازه‌چین"
- Sage and blush theme with a reworked dark theme
- New basket logo and favicon
- Cart drawer rows
- Theme tokens checked for WCAG contrast

### Fixed
- Cart total now includes discounts
- Carousel arrows were nearly invisible in the dark theme
- Product card "+" buttons did not use the page font

## [1.0.1] - 2026-12-26

### Added
- Favicon and dark color-scheme

### Changed
- Loading skeleton and reserved space reduce layout shift

### Fixed
- The catalog is fetched once and shared by all pages, and Retry now also fills the menu and footer

## [1.0.0] - 2026-11-26

First release: Docker setup, CI pipeline and Vercel deployment.

### Added
- Docker image served by nginx with an `/api` proxy, and a "Run with Docker" section in the README
- CI/deploy workflow and Vercel config; live URL in `shop.json`
- `npm run ci` script (lint, check, build)
- Release skill, AGENTS.md and CLAUDE.md
- Routes in `App.tsx` with a hash history: home page, product list page (PLP), product page and not found page
- PLP sorting by final price, with the sort kept in the URL search param
- Product page, linked from the product name
- Zustand stores: shared cart and theme (light / dark, persisted)
- Cart side drawer, kept in localStorage through the storage layer
- Home carousels from `home.json`, sale countdown, retry button for failed loads
- Meta description and `robots.txt` for SEO

### Changed
- Product page layout improved on mobile and balanced on desktop
- Data loading moved into the `useCatalog` hook; cart read from the store instead of props
- Carousels scroll with buttons instead of hash anchors
- README completed, with a mobile screenshot of the live site

### Fixed
- Unavailable localStorage no longer breaks the cart
- `index.html` has charset, viewport, title and an empty favicon
