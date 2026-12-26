import Announcement from "./Announcement";
import cartIcon from "../../assets/icons/cart.svg";
import CategoryNav from "./CategoryNav";
import type { Category, Shop } from "../types";
import ThemeToggle from "./ThemeToggle";
import { useCartStore } from "../hooks/useCartStore";
import { cartCount } from "../cart/cartTotal";
import SearchBox from "./SearchBox";
import { Link } from "@tanstack/react-router"
import { BRAND_NAME } from "../brand";
import { hasText } from "../catalog/shopInfo";

type HeaderProps = { 
    categories: Category[]
    shop: Shop | null
    onCartClick: () => void
}
export default function Header({categories, shop, onCartClick}: HeaderProps) {
    const count = useCartStore((s) => cartCount(s.items))
    return (
        <header>
            <Announcement notice={shop?.notice} />
            <input
            type="checkbox"
            id="hamburger-menu"
            className="visually-hidden"
            />
            <div className="header-row">
                <Link to="/" className="logo">
                    <svg width="40" height="40" viewBox="0 0 40 40" role="img" aria-labelledby="logo-title">
                        <title id="logo-title">{BRAND_NAME}</title>
                        <path d="M8.5 19 C8.5 4 31.5 4 31.5 19" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M16 18 C11 13 12 5 21 3 C22 11 20 15 16 18 Z" fill="currentColor" />
                        <path d="M23 18 L25 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        <g className="logo-blossom">
                            <circle cx="27" cy="7.6" r="2.6" />
                            <circle cx="30.2" cy="9.9" r="2.6" />
                            <circle cx="29" cy="13.6" r="2.6" />
                            <circle cx="25" cy="13.6" r="2.6" />
                            <circle cx="23.8" cy="9.9" r="2.6" />
                        </g>
                        <circle className="logo-cut" cx="27" cy="10.8" r="1.6" />
                        <rect x="4" y="18" width="32" height="5" rx="2.5" fill="currentColor" />
                        <path d="M7 22 H33 L30.4 33.4 Q30 36 27.5 36 H12.5 Q10 36 9.6 33.4 Z" fill="currentColor" />
                        <rect className="logo-cut" x="10.5" y="25.5" width="19" height="2.4" rx="1.2" />
                        <rect className="logo-cut" x="12" y="30.5" width="16" height="2.4" rx="1.2" />
                    </svg>
                </Link>
                <div className="title">
                    <h1>{BRAND_NAME}</h1>
                    <p>{hasText(shop?.slogan) ? shop.slogan : ""}</p>
                </div>
                <SearchBox />
                <ThemeToggle />
                <a className="cart" href="#cart" onClick={(event) => { event.preventDefault(); onCartClick() }}>
                    <span className="visually-hidden">سبد خرید</span>
                    <img src={cartIcon} alt=""/>
                    <span className="product-counter">{count.toLocaleString("fa-IR")}</span>
                </a>
                <span className="visually-hidden" aria-live="polite">{count.toLocaleString("fa-IR")} کالا در سبد خرید</span>
                <Link to="/checkout" className="add-button header-checkout">تسویه‌حساب</Link>
                <label htmlFor="hamburger-menu" className="menu-button">
                    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="18" x2="20" y2="18" />
                    </svg>
                    <span className="visually-hidden">منو</span>
                </label>
            </div>
            <CategoryNav categories={categories} />
        </header>
    )
}