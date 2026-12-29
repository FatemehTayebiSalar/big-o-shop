import { Link } from "@tanstack/react-router"
import { closeMobileMenu } from "../hooks/mobileMenu"
import type { Category } from "../types"

type CategoryNavProps = {
  categories: Category[]
}

function goToContact() {
  const footer = document.getElementById("contact")
  if (footer === null) return
  closeMobileMenu()
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  footer.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
  footer.focus({ preventScroll: true })
}

export default function CategoryNav({ categories }: CategoryNavProps) {
  return (
    <nav className="navbar" aria-label="منوی اصلی">
      <ul>
        <li className="all-categories">
          <Link onClick={closeMobileMenu} to="/">همه دسته‌ها</Link>
          <ul className="mega-menu">
            {categories.map((category) => (
              <li key={category.id}>
                <Link onClick={closeMobileMenu} to="/plp/$carouselId" params={{ carouselId: category.slug }}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </li>
        <li><Link onClick={closeMobileMenu} to="/plp/$carouselId" params={{ carouselId: "offers" }}>پیشنهاد ویژه</Link></li>
        <li><Link onClick={closeMobileMenu} to="/plp/$carouselId" params={{ carouselId: "fruits" }}>میوه و سبزی</Link></li>
        <li><Link onClick={closeMobileMenu} to="/plp/$carouselId" params={{ carouselId: "dairy" }}>لبنیات</Link></li>
        <li><Link onClick={closeMobileMenu} to="/plp/$carouselId" params={{ carouselId: "bakery" }}>نان تازه</Link></li>
        <li>
          <button type="button" className="nav-button" onClick={goToContact}>تماس با ما</button>
        </li>
      </ul>
    </nav>
  )
}