import type { Category, Shop } from "../types"
import { Link } from "@tanstack/react-router"
import { BRAND_NAME } from "../brand"
import { hasText, scheduleLines, telHref } from "../catalog/shopInfo"

type FooterProps = {
  categories: Category[]
  shop: Shop | null
}

const HELP_ITEMS = ["شیوه ارسال", "بازگشت کالا", "پرسش‌های پرتکرار"]

export default function Footer({ categories, shop }: FooterProps) {
    const loading = shop === null
    const hours = shop === null ? [] : scheduleLines(shop)
    return (
        <footer id="contact" tabIndex={-1} aria-label="تماس و اطلاعات فروشگاه" className={loading ? "footer-loading" : undefined}>
            <section className="address-section">
            <h2>{BRAND_NAME}</h2>
            {hasText(shop?.about) && <p>{shop.about}</p>}
            {(hasText(shop?.address) || hasText(shop?.phone)) && (
                <address>
                    {hasText(shop?.address) && <p>{shop.address}</p>}
                    {hasText(shop?.phone) && (
                        <a href={telHref(shop.phone)}><bdi dir="ltr">{shop.phone}</bdi></a>
                    )}
                </address>
            )}
            </section>

            <nav aria-labelledby="quick-links">
                <h2 id="quick-links">دسته ها</h2>
                <ul>
                    {categories.map((category) =>
                        <li key={category.id}>
                            <Link to="/plp/$carouselId" params={{ carouselId: category.slug }}>{category.name}</Link>
                        </li>
                    )}
                </ul>
            </nav>
            <section className="guide">
            <h2>راهنما</h2>
            <ul>
                {HELP_ITEMS.map((item) => <li key={item}>{item}</li>)}
            </ul>
            </section>
            {(loading || hours.length > 0) && (
                <section className="info">
                <h2>ساعت کاری</h2>
                <ul>
                    {hours.map((line) => <li key={line}>{line}</li>)}
                </ul>
                </section>
            )}
            <div className="footer-bottom">
            <p><small>© ۱۴۰۵ {BRAND_NAME} · عضو دار و دسته چهل‌نفره</small></p>
            <a
            href="#"
            onClick={(event) => {
                event.preventDefault()
                window.scrollTo({ top: 0 })
            }}
            >
                بازگشت به بالا <span aria-hidden="true">&#8593;</span>
            </a>
            </div>

        </footer>
    )
}
