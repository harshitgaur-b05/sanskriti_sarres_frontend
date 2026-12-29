"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/CartContext";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { totalItems, setCartOpen } = useCart();
  const pathname = usePathname();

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
            className="lg:hidden text-on-surface"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            <span className="material-symbols-outlined text-2xl">menu</span>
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
            <Link
              href="/"
              className="text-on-surface hover:text-primary transition-colors font-medium text-[14px] tracking-wide"
            >
              Home
            </Link>
            <Link
              href="/products"
              className="text-on-surface-variant hover:text-on-surface transition-colors font-medium text-[14px] tracking-wide"
            >
              Products
            </Link>
            <Link
              href="/gifting"
              className="text-on-surface-variant hover:text-on-surface transition-colors font-medium text-[14px] tracking-wide"
            >
              Gifting
            </Link>
            <Link
              href="/about"
              className="text-on-surface-variant hover:text-on-surface transition-colors font-medium text-[14px] tracking-wide"
            >
              About Us
            </Link>
            <Link
              href="/blog"
              className="text-on-surface-variant hover:text-on-surface transition-colors font-medium text-[14px] tracking-wide"
            >
              Blog
            </Link>
            <Link
              href="/contact"
              className="text-on-surface-variant hover:text-on-surface transition-colors font-medium text-[14px] tracking-wide"
            >
              Contact Us
            </Link>
          </nav>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-4 lg:gap-6">
          <Link
            href="/products"
            aria-label="Search Catalog"
            className="text-on-surface-variant hover:text-on-surface transition-colors flex items-center"
          >
            <span className="material-symbols-outlined">search</span>
          </Link>

          {/* Cart Button */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative text-on-surface-variant hover:text-on-surface transition-colors"
            aria-label={`Open cart, ${totalItems} items`}
          >
            <span className="material-symbols-outlined">shopping_bag</span>
            {totalItems > 0 && (
              <span key={totalItems} className="badge-pop absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-on-primary text-[9px] font-bold rounded-full flex items-center justify-center leading-none shadow-xs">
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
        <Link
          href="/"
          className="font-label-md text-label-md text-on-surface uppercase tracking-widest hover:text-primary transition-colors py-2 border-b border-outline-variant/20 active:scale-[0.98]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          Home
        </Link>
        <Link
          href="/products"
          className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest hover:text-on-surface transition-colors py-2 border-b border-outline-variant/20 active:scale-[0.98]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          Products
        </Link>
        <Link
          href="/gifting"
          className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest hover:text-on-surface transition-colors py-2 border-b border-outline-variant/20 active:scale-[0.98]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          Gifting
        </Link>
        <Link
          href="/about"
          className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest hover:text-on-surface transition-colors py-2 border-b border-outline-variant/20 active:scale-[0.98]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          About Us
        </Link>
        <Link
          href="/blog"
          className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest hover:text-on-surface transition-colors py-2 border-b border-outline-variant/20 active:scale-[0.98]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          Blog
        </Link>
        <Link
          href="/contact"
          className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest hover:text-on-surface transition-colors py-2 active:scale-[0.98]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          Contact Us
        </Link>
      </div>
    </header>
  );
}
