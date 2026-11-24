import { useState, type FormEvent, type ReactNode } from "react";
import {
  CircleUserRound,
  Heart,
  Mail,
  Menu,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import BrandLogo from "./BrandLogo";
import SocialLinks from "./SocialLinks";
import { usePublicSettings } from "@/lib/settings";
import { useCart } from "@/lib/cart";

export default function StorefrontLayout({
  children,
  title,
  eyebrow,
}: {
  children: ReactNode;
  title: string;
  eyebrow?: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [, setLocation] = useLocation();
  const { announcement, supportEmail } = usePublicSettings();
  const { count } = useCart();

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = search.trim();
    setSearchOpen(false);
    setLocation(
      term ? `/collection?search=${encodeURIComponent(term)}` : "/collection"
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#171613]">
      {announcement && (
        <div
          className="border-b border-black/[0.06] bg-[#171613] px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[.15em] text-[#f4efe4]"
          role="region"
          aria-label="Store announcement"
        >
          <span className="mx-auto block max-w-5xl leading-relaxed">
            {announcement}
          </span>
        </div>
      )}

      <header className="glass-nav sticky top-0 z-40">
        <div className="container flex h-16 items-center justify-between gap-4">
          <BrandLogo />
          <nav
            aria-label="Main navigation"
            className="hide-mobile flex items-center gap-7 text-[13px] font-medium text-[#5f5a51] lg:gap-8"
          >
            <Link href="/collection" className="nav-link">
              Shop
            </Link>
            <Link href="/finder" className="nav-link">
              Scent index
            </Link>
            <Link href="/about" className="nav-link">
              About
            </Link>
            <Link href="/contact" className="nav-link">
              Contact
            </Link>
          </nav>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              className="icon-button"
              onClick={() => setSearchOpen(value => !value)}
              aria-label="Search fragrances"
              aria-expanded={searchOpen}
              aria-controls="store-search"
            >
              {searchOpen ? <X size={16} /> : <Search size={16} />}
            </button>
            <Link
              href="/account"
              className="icon-button hide-mobile"
              aria-label="Your account"
            >
              <CircleUserRound size={16} />
            </Link>
            <Link
              href="/wishlist"
              className="icon-button hide-mobile"
              aria-label="Wishlist"
            >
              <Heart size={16} />
            </Link>
            <Link
              href="/cart"
              className="icon-button relative"
              aria-label={`Shopping bag, ${count} item${count === 1 ? "" : "s"}`}
            >
              <ShoppingBag size={16} />
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#b08c4f] px-1 text-[10px] font-bold text-white"
                >
                  {count}
                </span>
              )}
            </Link>
            <button
              type="button"
              className="icon-button mobile-only"
              onClick={() => setMenuOpen(value => !value)}
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="store-mobile-menu"
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="container pb-4">
            <form
              id="store-search"
              role="search"
              onSubmit={submitSearch}
              className="flex items-center gap-3 rounded-xl border border-black/[0.09] bg-white px-4 py-3"
            >
              <Search
                size={16}
                aria-hidden="true"
                className="shrink-0 text-[#a39a8c]"
              />
              <input
                autoFocus
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Escape") setSearchOpen(false);
                }}
                placeholder="Search by fragrance, house or note"
                aria-label="Search by fragrance, house or note"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#a39a8c]"
              />
              <button
                type="submit"
                className="shrink-0 text-[11px] font-semibold uppercase tracking-[.1em] text-[#8a7351]"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {menuOpen && (
          <nav
            id="store-mobile-menu"
            aria-label="Mobile navigation"
            className="border-y border-black/[0.06] bg-[#f7f5f0] px-5 pb-6 pt-4 shadow-sm mobile-only"
          >
            <div className="grid gap-1 text-sm font-medium text-[#5f5a51]">
              {[
                { href: "/collection", label: "Shop" },
                { href: "/finder", label: "Scent index" },
                { href: "/about", label: "Our story" },
                { href: "/contact", label: "Contact" },
                { href: "/account", label: "Account" },
                { href: "/wishlist", label: "Wishlist" },
              ].map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-2 py-2.5 hover:bg-black/[0.04]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main>
        <div className="container pb-8 pt-10 md:pt-12">
          <div className="eyebrow">
            {eyebrow ?? "UKIZ-BD / The considered edit"}
          </div>
          <h1 className="mt-2 max-w-3xl break-words font-serif text-3xl leading-[1.1] tracking-[-.025em] sm:text-4xl lg:text-[2.9rem]">
            {title}
          </h1>
        </div>
        {children}
      </main>

      <footer className="mt-16 border-t border-black/[0.07] bg-white/60">
        <div className="container py-12">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-8">
            <div>
              <BrandLogo />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#7a746a]">
                Modern fragrance for people who know that presence is felt
                before it is seen.
              </p>
              <div className="mt-5 flex items-center gap-1.5">
                <SocialLinks dark={false} />
                {supportEmail && (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="icon-button"
                    aria-label="Email UKIZ-BD"
                  >
                    <Mail size={15} />
                  </a>
                )}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a39a8c]">
                Explore
              </div>
              <div className="mt-4 grid gap-2.5 text-sm text-[#5f5a51]">
                <Link href="/collection" className="hover:text-[#171613]">
                  Shop all
                </Link>
                <Link href="/finder" className="hover:text-[#171613]">
                  Scent index
                </Link>
                <Link href="/about" className="hover:text-[#171613]">
                  Our story
                </Link>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a39a8c]">
                For you
              </div>
              <div className="mt-4 grid gap-2.5 text-sm text-[#5f5a51]">
                <Link href="/account" className="hover:text-[#171613]">
                  Your account
                </Link>
                <Link href="/wishlist" className="hover:text-[#171613]">
                  Your wishlist
                </Link>
                <Link href="/cart" className="hover:text-[#171613]">
                  Your bag
                </Link>
                <Link href="/refund-policy" className="hover:text-[#171613]">
                  Refund &amp; exchange
                </Link>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a39a8c]">
                Get in touch
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#7a746a]">
                Questions, recommendations or just want to talk perfume?
              </p>
              {supportEmail && (
                <a
                  href={`mailto:${supportEmail}`}
                  className="mt-3 block text-sm font-medium text-[#8a7351] hover:text-[#171613]"
                >
                  {supportEmail}
                </a>
              )}
              <Link
                href="/contact"
                className="mt-2 block text-sm text-[#5f5a51] hover:text-[#171613]"
              >
                Contact us →
              </Link>
            </div>
          </div>
          <div className="mt-10 flex flex-col justify-between gap-2 border-t border-black/[0.07] pt-5 text-[11px] text-[#a39a8c] md:flex-row">
            <span>
              © {new Date().getFullYear()} UKIZ-BD. Made with intention.
            </span>
            <span>Dhaka · Bangladesh / Nationwide delivery</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
