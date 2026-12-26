import type { SkeletonVariant } from "../types"

type CatalogSkeletonProps = {
  variant: SkeletonVariant
}

const CARD_COUNT = 6
const CATEGORY_COUNT = 7
const HOME_CAROUSEL_COUNT = 2
const EMPTY = "\u00a0"

function range(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index)
}

function SkeletonCards() {
  return (
    <>
      {range(CARD_COUNT).map((index) => (
        <li key={index}>
          <div className="product-card skeleton-card">
            <span className="product-img skeleton-box" />
            <h3 className="skeleton-text">{EMPTY}</h3>
            <p className="skeleton-text">{EMPTY}</p>
            <div className="card-footer">
              <p className="skeleton-text">{EMPTY}</p>
              <span className="skeleton-button skeleton-box" />
            </div>
          </div>
        </li>
      ))}
    </>
  )
}

function HomeSkeleton() {
  return (
    <>
      <section className="categories" aria-hidden="true">
        <h2>دسته بندی ها</h2>
        <ul>
          {range(CATEGORY_COUNT).map((index) => (
            <li className="category-item" key={index}>
              <div className="skeleton-tile">
                <span className="category-icon skeleton-box" />
                <h3 className="skeleton-text">{EMPTY}</h3>
              </div>
            </li>
          ))}
        </ul>
      </section>
      {range(HOME_CAROUSEL_COUNT).map((index) => (
        <section className="product-carousel" aria-hidden="true" key={index}>
          <div className="carousel-header">
            <div className="carousel-title">
              <h2 className="skeleton-text">{EMPTY}</h2>
            </div>
            <div className="carousel-arrows">
              <span className="skeleton-arrow skeleton-box" />
              <span className="skeleton-arrow skeleton-box" />
            </div>
          </div>
          <ul>
            <SkeletonCards />
          </ul>
        </section>
      ))}
    </>
  )
}

function ListSkeleton() {
  return (
    <section aria-hidden="true">
      <div className="carousel-header">
        <h2 className="skeleton-text">{EMPTY}</h2>
        <span className="skeleton-text">{EMPTY}</span>
      </div>
      <div className="sort-links">
        <span className="sort-link skeleton-text">{EMPTY}</span>
        <span className="sort-link skeleton-text">{EMPTY}</span>
      </div>
      <ul className="plp-grid">
        <SkeletonCards />
      </ul>
    </section>
  )
}

function ProductSkeleton() {
  return (
    <div className="product-page" aria-hidden="true">
      <div className="product-page-img skeleton-box" />
      <div className="product-page-info">
        <h2 className="skeleton-text">{EMPTY}</h2>
        <p className="skeleton-text">{EMPTY}</p>
        <p className="skeleton-text">{EMPTY}</p>
        <span className="add-button skeleton-box">{EMPTY}</span>
        <span className="text-link skeleton-text">{EMPTY}</span>
      </div>
    </div>
  )
}

export default function CatalogSkeleton({ variant }: CatalogSkeletonProps) {
  return (
    <>
      <p className="visually-hidden" role="status">در حال بارگذاری...</p>
      {variant === "home" && <HomeSkeleton />}
      {variant === "list" && <ListSkeleton />}
      {variant === "product" && <ProductSkeleton />}
    </>
  )
}
