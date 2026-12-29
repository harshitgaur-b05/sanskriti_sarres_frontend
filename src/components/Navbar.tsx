"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/CartContext";

const LINKS = [
  ["/", "Home"],
  ["/products", "Products"],
  ["/gifting", "Gifting"],
  ["/about", "About Us"],
  ["/blog", "Blog"],
  ["/contact", "Contact Us"],
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { totalItems, setCartOpen } = useCart();
  const pathname = usePathname();
  // A product or blog post keeps its section marked
  const current = (href: string) => ((href === "/" ? pathname === "/" : pathname.startsWith(href)) ? "page" : undefined);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 w-full z-50 transition-all duration-300 bg-surface/95 backdrop-blur-md border-b border-outline-variant/30 shadow-sm"
    >
      <div className="h-20 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex items-center justify-between">
        <div className="flex items-center gap-4 lg:gap-12">
          <button
            className="nav-icon lg:hidden -mr-2 -ml-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Menu"
            aria-expanded={isMobileMenuOpen}
          >
            <span className="material-symbols-outlined text-2xl">{isMobileMenuOpen ? "close" : "menu"}</span>
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <Image
              width={46}
              height={44}
              src="/logo_sanskriti.webp"
              alt="Sanskriti Sarees Mill Logo"
              className="h-10 md:h-11 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <span className="font-headline-md text-on-surface text-[16px] md:text-[18px] font-medium hidden sm:inline-block tracking-tight">
              Sanskriti Sarees Mill
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} aria-current={current(href)} className="nav-link font-medium text-[14px] tracking-wide">
                {label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-1 lg:gap-3">
          <Link
            href="/products"
            aria-label="Search Catalog"
            className="nav-icon"
          >
            <span className="material-symbols-outlined">search</span>
          </Link>

          {/* Cart Button */}
          <button
            onClick={() => setCartOpen(true)}
            className="nav-icon relative"
            aria-label={`Open cart, ${totalItems} items`}
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            {totalItems > 0 && (
              <span key={totalItems} className="badge-pop absolute top-0.5 right-0.5 w-4 h-4 bg-primary text-on-primary text-[9px] font-bold rounded-full flex items-center justify-center leading-none shadow-xs">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <div
        className={`lg:hidden absolute top-20 left-0 w-full bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/30 px-margin-mobile flex flex-col gap-4 shadow-xl overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] origin-top ${
          isMobileMenuOpen ? "max-h-[400px] py-4 opacity-100 scale-y-100" : "max-h-0 py-0 opacity-0 scale-y-95 border-transparent"
        }`}
      >
        {LINKS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={current(href)}
            className="nav-link-mobile font-label-md text-label-md uppercase tracking-widest py-2 border-b border-outline-variant/20 last:border-0 text-on-surface-variant transition-transform active:scale-[0.98]"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            {label}
          </Link>
        ))}
      </div>
    </header>
  );
}
