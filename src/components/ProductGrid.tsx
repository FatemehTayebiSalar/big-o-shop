import type { ReactNode } from "react"
import type { CardInfo, Product } from "../types"
import ProductCard from "./ProductCard"

type ProductGridProps = {
  sectionId: string
  title: string
  getInfo: (product: Product) => CardInfo
  products: Product[]
  headerExtra?: ReactNode
  highlighted?: boolean
}

export default function ProductGrid({ title, sectionId, getInfo, products, headerExtra, highlighted = false }: ProductGridProps) {
    const firstCard = `first-${sectionId}`
    const lastCard = `last-${sectionId}`

    function signArrow(i: number): string | undefined {
        if (i === 0) return firstCard
        if (i === products.length - 1) return lastCard
        return undefined
    }

    // Scrolls one card into view inside the row, without changing the address
    function scrollToCard(id: string) {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" })
    }

    return (
        <section className={highlighted ? "product-carousel offers-band" : "product-carousel"} id={sectionId}>
            <div className="carousel-header">
                <div className="carousel-title">
                    <h2>{title}</h2>
                    {headerExtra}
                </div>
                <div className="carousel-arrows">
                    <button type="button" onClick={() => scrollToCard(firstCard)}>
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 12h16m-7-7l7 7l-7 7" /></svg>
                        <span className="visually-hidden">اولین محصول در {title}</span>
                    </button>
                    <button type="button" onClick={() => scrollToCard(lastCard)}>
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m11 5l-7 7l7 7m-7-7h16" /></svg>
                        <span className="visually-hidden">آخرین محصول در {title}</span>
                    </button>
                </div>
            </div>
            <ul>
                {products.map((product, index) => (
                    <ProductCard key={product.id} product={product} info={getInfo(product)} anchorId={signArrow(index)} />
                ))}
            </ul>
        </section>
    )
}