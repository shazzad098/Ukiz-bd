import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Link } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleUserRound,
  Heart,
  LockKeyhole,
  Mail,
  Menu,
  Minus,
  MoveRight,
  PackageOpen,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import BrandLogo from "@/components/BrandLogo";
import SocialLinks from "@/components/SocialLinks";
import { PromoPopup } from "@/components/PromoPopup";
import { usePublicSettings } from "@/lib/settings";
import {
  fromPrice,
  hasPremium,
  premiumAvailable,
  priceForSize,
  stockForSize,
  useProducts,
  type StoreProduct,
} from "@/lib/products";
import { useCustomer } from "@/lib/customer";
import { cartLineKey, useCart } from "@/lib/cart";
import { imageSrcSet, imageUrl } from "@/lib/images";
import { useWishlist } from "@/lib/wishlist";
import { recommendScent } from "@/lib/scent-matcher";
import { useActiveDeals } from "@/lib/deals";

export type Product = StoreProduct;

export type { CartItem } from "@/lib/cart";

export const money = (value: number) => `৳${value.toLocaleString("en-BD")}`;

function Logo({ light = false }: { light?: boolean }) {
  return <BrandLogo light={light} />;
}

function ProductCard({
  product,
  onAdd,
  onWish,
  wished,
}: {
  product: Product;
  onAdd: (product: Product) => void;
  onWish: (id: string) => void;
  wished: boolean;
}) {
  return (
    <article className="group min-w-0">
      <div
        className="relative aspect-[.85] overflow-hidden rounded-xl border border-black/[0.06] bg-[#e9e3d7]"
        style={{ backgroundColor: product.tone }}
      >
        <Link
          href={`/product/${product.id}`}
          className="absolute inset-0 z-0"
          aria-label={`View ${product.brand} ${product.name} details`}
        >
          {product.image ? (
            <img
              src={imageUrl(product.image, 900)}
              onError={event => {
                event.currentTarget.style.visibility = "hidden";
              }}
              srcSet={imageSrcSet(product.image)}
              sizes="(min-width: 1024px) 23vw, (min-width: 640px) 40vw, 46vw"
              alt={`${product.brand} ${product.name}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              loading="lazy"
              decoding="async"
            />
          ) : null}
          {product.badge && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.1em] backdrop-blur">
              {product.badge}
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => onWish(product.id)}
          className={`absolute right-2.5 top-2.5 z-10 grid h-9 w-9 place-items-center rounded-full border border-black/[0.06] bg-white/85 backdrop-blur transition-colors hover:text-[#171613] ${
            wished ? "text-[#a4824e]" : "text-[#6f6a61]"
          }`}
          aria-label={
            wished
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={wished}
        >
          <Heart size={15} fill={wished ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="pt-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#8a7351]">
              {product.brand}
            </div>
            <Link href={`/product/${product.id}`}>
              <h3 className="mt-0.5 truncate font-serif text-lg leading-snug tracking-[-.01em]">
                {product.name}
              </h3>
            </Link>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-[9px] uppercase tracking-[.1em] text-[#a39a8c]">
              From
            </div>
            <div className="text-sm font-semibold tracking-tight">
              {money(fromPrice(product))}
            </div>
          </div>
        </div>
        <p className="mt-1 truncate text-xs text-[#8a8378]">
          {product.family} · {product.notes}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap gap-1">
            {product.sizes.slice(0, 3).map(size => (
              <span
                key={size}
                className="rounded-md bg-[#f1ede4] px-1.5 py-0.5 text-[10px] text-[#6f6a61]"
              >
                {size}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onAdd(product)}
            className="shrink-0 rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-semibold transition-colors hover:border-[#171613] hover:bg-[#171613] hover:text-white"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: string;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h2 className="mt-2 max-w-xl font-serif text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.1] tracking-[-.025em]">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#7a746a]">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href="/collection"
          className="group inline-flex shrink-0 items-center gap-1.5 pb-0.5 text-xs font-semibold text-[#8a7351] hover:text-[#171613]"
        >
          {action}
          <MoveRight
            size={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}

function Finder({
  onAdd,
  products,
  eyebrow,
  title,
  description,
}: {
  onAdd: (product: Product) => void;
  products: Product[];
  eyebrow: string;
  title: string;
  description: string;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const prompts = [
    {
      label: "Choose a mood",
      question: "What do you want to leave in the air?",
      options: ["Fresh", "Soft", "Magnetic", "Grounded"],
    },
    {
      label: "Choose a moment",
      question: "When will you wear it most?",
      options: [
        "Everyday",
        "After dark",
        "Slow mornings",
        "A special occasion",
      ],
    },
    {
      label: "Choose an intensity",
      question: "How close should it sit?",
      options: [
        "Skin-close",
        "A quiet trail",
        "Make an entrance",
        "Let it linger",
      ],
    },
  ];
  const current = prompts[step];
  const complete = step >= prompts.length;
  const recommendation = complete
    ? recommendScent(products, {
        mood: answers[0],
        moment: answers[1],
        intensity: answers[2],
      })
    : undefined;
  const choose = (option: string) => {
    setAnswers(previous => [...previous, option]);
    setStep(previous => previous + 1);
  };

  return (
    <section id="finder" className="container scroll-mt-24 py-12 md:py-16">
      <div className="grid overflow-hidden rounded-2xl border border-black/[0.07] bg-white md:grid-cols-[.85fr_1.15fr]">
        <div className="p-6 sm:p-8 lg:p-10">
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="mt-2 max-w-md font-serif text-3xl leading-[1.1] tracking-[-.025em] sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#7a746a]">
            {description}
          </p>
          <div
            className="mt-7 flex items-center gap-1.5"
            aria-label={`Step ${Math.min(step + 1, 3)} of 3`}
          >
            {[0, 1, 2].map(item => (
              <span
                key={item}
                className={`h-1 rounded-full transition-all ${
                  item < step
                    ? "w-10 bg-[#a4824e]"
                    : item === step
                      ? "w-10 bg-[#d8c39c]"
                      : "w-5 bg-black/10"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="border-t border-black/[0.06] bg-[#faf8f3] p-5 sm:p-7 md:border-l md:border-t-0 lg:p-8">
          {!complete ? (
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[.14em] text-[#a39a8c]">
                  <span>{current.label}</span>
                  <span>0{step + 1} / 03</span>
                </div>
                <h3 className="max-w-lg font-serif text-2xl leading-snug sm:text-3xl">
                  {current.question}
                </h3>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {current.options.map(option => (
                  <button
                    type="button"
                    key={option}
                    onClick={() => choose(option)}
                    className="group flex min-h-16 items-end justify-between rounded-lg border border-black/[0.08] bg-white p-3 text-left text-xs font-medium transition-colors hover:border-[#b08c4f] hover:bg-[#fbf7ef]"
                  >
                    <span>{option}</span>
                    <ArrowUpRight
                      size={13}
                      className="text-[#a39a8c] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : recommendation ? (
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.14em] text-[#8a7351]">
                <Sparkles size={13} /> Your match is in
              </div>
              <div className="mt-6 flex items-center gap-4">
                <img
                  src={imageUrl(recommendation.image, 360)}
                  alt={`${recommendation.brand} ${recommendation.name}`}
                  className="h-24 w-20 rounded-lg object-cover"
                  loading="lazy"
                />
                <div>
                  <div className="text-[10px] uppercase tracking-[.13em] text-[#8a8378]">
                    {recommendation.brand}
                  </div>
                  <div className="mt-0.5 font-serif text-2xl">
                    {recommendation.name}
                  </div>
                  <div className="mt-1 text-xs text-[#7a746a]">
                    {recommendation.notes}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAdd(recommendation)}
                  className="primary-button dark"
                >
                  Try {recommendation.name} <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setAnswers([]);
                  }}
                  className="rounded-full px-3 py-2 text-xs font-medium text-[#7a746a] hover:text-[#171613]"
                >
                  Start over
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-start justify-center">
              <h3 className="font-serif text-2xl">
                We're refreshing the scent edit.
              </h3>
              <p className="mt-2 text-sm text-[#7a746a]">
                Please try the finder again in a moment.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  setAnswers([]);
                }}
                className="mt-5 text-xs font-semibold text-[#8a7351] underline underline-offset-4"
              >
                Start over
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  const [, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const { ids: wishlistIds, toggle: toggleSavedProduct } = useWishlist();
  const {
    items: cart,
    count: cartCount,
    total: cartTotal,
    addItem,
    updateQuantity: changeCartQty,
    removeItem: removeCartItem,
    updateSize,
    togglePremium,
  } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const {
    products,
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useProducts();
  const { data: activeDeals = [] } = useActiveDeals();
  const { requireAuth, isAuthenticated } = useCustomer();
  const { announcement, supportEmail, freeThreshold, content, popupDelayMs } =
    usePublicSettings();
  const featuredProduct =
    (content.heroProductId &&
      products.find(product => product.id === content.heroProductId)) ||
    products[0];
  const heroImageSrc = content.heroImage.trim() || featuredProduct?.image || "";

  useEffect(() => {
    if (!cartOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [cartOpen]);

  const filters = useMemo(() => {
    const values = Array.from(
      new Set(
        products
          .map(
            product =>
              product.vibe?.trim() || product.family.split("/")[0]?.trim()
          )
          .filter((value): value is string => Boolean(value))
      )
    ).sort();
    return ["All", ...values];
  }, [products]);
  const categories = useMemo(() => {
    const byFamily = new Map<string, Product>();
    for (const product of products) {
      const name = product.vibe?.trim() || product.family.split("/")[0]?.trim();
      if (name && !byFamily.has(name)) byFamily.set(name, product);
    }
    return Array.from(byFamily.entries())
      .slice(0, 4)
      .map(([name, product]) => ({ name, product }));
  }, [products]);
  const filteredProducts = useMemo(
    () =>
      products.filter(product => {
        const matchesFilter =
          activeFilter === "All" ||
          `${product.family} ${product.vibe ?? ""} ${product.notes}`
            .toLowerCase()
            .includes(activeFilter.toLowerCase());
        const query = search.toLowerCase();
        const matchesSearch =
          !query ||
          `${product.name} ${product.brand} ${product.notes}`
            .toLowerCase()
            .includes(query);
        return matchesFilter && matchesSearch;
      }),
    [activeFilter, search, products]
  );

  const addToCart = (product: Product) => {
    const size = product.sizes[0];
    if (!size || stockForSize(product, size) === 0 || !addItem(product)) {
      toast.error(
        `${product.name} is currently unavailable in a purchasable size.`
      );
      return;
    }
    setCartOpen(true);
    toast.success(`${product.name} added to your bag`, {
      description: "Your edit is waiting in the cart.",
    });
  };
  const updateQuantity = (item: (typeof cart)[number], amount: number) => {
    if (!changeCartQty(cartLineKey(item), amount) && amount > 0)
      toast.error("You have reached the available stock for this size.");
  };
  const removeFromCart = (item: (typeof cart)[number]) =>
    removeCartItem(cartLineKey(item));
  const toggleWishlist = (id: string) => {
    const saved = toggleSavedProduct(id);
    toast.success(
      saved ? "Saved to your wishlist." : "Removed from your wishlist."
    );
  };

  return (
    <div id="top" className="min-h-screen bg-[#f7f5f0] text-[#171613]">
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
          <Logo />
          <nav
            aria-label="Main navigation"
            className="hide-mobile flex items-center gap-7 text-[13px] font-medium text-[#5f5a51] lg:gap-8"
          >
            <Link className="nav-link" href="/collection">
              Shop
            </Link>
            <Link className="nav-link" href="/finder">
              Scent index
            </Link>
            <Link className="nav-link" href="/about">
              About
            </Link>
            <Link className="nav-link" href="/contact">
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
              aria-controls="home-search"
            >
              {searchOpen ? <X size={16} /> : <Search size={16} />}
            </button>
            <button
              type="button"
              className="icon-button hide-mobile"
              onClick={() =>
                setLocation(isAuthenticated ? "/account" : "/signin")
              }
              aria-label="Account"
            >
              <CircleUserRound size={16} />
            </button>
            <Link
              href="/wishlist"
              className="icon-button hide-mobile"
              aria-label="Wishlist"
            >
              <Heart size={16} />
            </Link>
            <button
              type="button"
              className="icon-button relative"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
            >
              <ShoppingBag size={16} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#b08c4f] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              className="icon-button mobile-only"
              onClick={() => setMenuOpen(value => !value)}
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="home-mobile-menu"
            >
              {menuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div id="home-search" className="container pb-4">
            <div
              role="search"
              className="flex items-center gap-3 rounded-xl border border-black/[0.09] bg-white px-4 py-3"
            >
              <Search size={16} className="shrink-0 text-[#a39a8c]" />
              <input
                autoFocus
                type="search"
                aria-label="Search by name, note or mood"
                value={search}
                onChange={event => setSearch(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Escape") setSearchOpen(false);
                }}
                placeholder="Search by name, note or mood"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#a39a8c]"
              />
              {search.trim() !== "" && (
                <span className="whitespace-nowrap text-[11px] text-[#8a8378]">
                  {filteredProducts.length} found
                </span>
              )}
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setSearchOpen(false);
                }}
                className="text-[#8a8378] hover:text-[#171613]"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {menuOpen && (
          <nav
            id="home-mobile-menu"
            aria-label="Mobile navigation"
            className="border-y border-black/[0.06] bg-[#f7f5f0] px-5 pb-6 pt-4 shadow-sm mobile-only"
          >
            <div className="grid gap-1 text-sm font-medium text-[#5f5a51]">
              {[
                { href: "/collection", label: "Shop all" },
                { href: "#categories", label: "Browse by family" },
                { href: "#finder", label: "Scent index" },
                { href: "#story", label: "Our story" },
                { href: "/contact", label: "Contact" },
                { href: "/account", label: "Account" },
                { href: "/wishlist", label: "Wishlist" },
              ].map(item =>
                item.href.startsWith("#") ? (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-2 py-2.5 hover:bg-black/[0.04]"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-2 py-2.5 hover:bg-black/[0.04]"
                  >
                    {item.label}
                  </Link>
                )
              )}
            </div>
          </nav>
        )}
      </header>

      <main>
        <section className="container pt-8 sm:pt-12 lg:pt-14">
          <div className="grid gap-8 md:grid-cols-[1fr_.9fr] md:items-center md:gap-8 lg:gap-12">
            <div>
              <div className="eyebrow">{content.heroEyebrow}</div>
              <h1 className="mt-3 font-serif text-[clamp(2.4rem,4.8vw,3.9rem)] leading-[1.03] tracking-[-.035em]">
                {content.heroTitle}
                {content.heroTitleAccent ? (
                  <>
                    <br />
                    <em className="text-[#a4824e] not-italic">
                      {content.heroTitleAccent}
                    </em>
                  </>
                ) : null}
              </h1>
              {content.heroSubtitle ? (
                <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#6f6a61] sm:text-base">
                  {content.heroSubtitle}
                </p>
              ) : null}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {content.heroPrimaryLabel ? (
                  <a
                    href={content.heroPrimaryHref || "#collection"}
                    className="primary-button dark"
                  >
                    {content.heroPrimaryLabel} <ArrowRight size={14} />
                  </a>
                ) : null}
                {content.heroSecondaryLabel ? (
                  <a
                    href={content.heroSecondaryHref || "#finder"}
                    className="secondary-button"
                  >
                    {content.heroSecondaryLabel}
                  </a>
                ) : null}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-black/[0.07] pt-5 text-xs text-[#8a8378]">
                {[
                  "100% original juice",
                  "3–15ml decants",
                  "Nationwide delivery",
                ].map(item => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check size={13} className="text-[#a4824e]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div>
              {heroImageSrc ? (
                <div className="relative overflow-hidden rounded-2xl border border-black/[0.07] bg-[#e9e3d7]">
                  <div className="aspect-[.92] sm:aspect-[1.05] md:aspect-[.82]">
                    <img
                      src={imageUrl(heroImageSrc, 1200)}
                      srcSet={imageSrcSet(heroImageSrc)}
                      onError={event => {
                        event.currentTarget.style.visibility = "hidden";
                      }}
                      sizes="(min-width: 1024px) 44vw, 92vw"
                      alt={
                        featuredProduct
                          ? `${featuredProduct.brand} ${featuredProduct.name} fragrance`
                          : content.heroTitle
                      }
                      className="h-full w-full object-cover"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </div>
                </div>
              ) : productsLoading ? (
                <div className="aspect-[.92] animate-pulse rounded-2xl border border-black/[0.05] bg-[#ece6da] sm:aspect-[1.05] md:aspect-[.82]" />
              ) : (
                <div className="flex aspect-[.95] flex-col justify-end rounded-2xl border border-black/[0.07] bg-white p-6 sm:p-8">
                  <div className="eyebrow">Live collection</div>
                  <h2 className="mt-2 max-w-md font-serif text-3xl leading-tight">
                    {productsError
                      ? "The edit is unavailable."
                      : "Your next signature starts here."}
                  </h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#7a746a]">
                    {productsError
                      ? "We could not reach the live catalogue."
                      : "New fragrances appear here as soon as they are added."}
                  </p>
                  {productsError ? (
                    <button
                      type="button"
                      onClick={() => void refetchProducts()}
                      className="mt-5 w-fit text-xs font-semibold text-[#8a7351] underline underline-offset-4"
                    >
                      Retry catalogue
                    </button>
                  ) : (
                    <Link
                      href="/collection"
                      className="mt-5 w-fit text-xs font-semibold text-[#8a7351] underline underline-offset-4"
                    >
                      View collection
                    </Link>
                  )}
                </div>
              )}

              {!content.heroImage && featuredProduct && heroImageSrc ? (
                <div className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-black/[0.07] bg-white px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-[9px] font-semibold uppercase tracking-[.13em] text-[#a39a8c]">
                      From the collection
                    </div>
                    <div className="truncate font-serif text-lg">
                      {featuredProduct.name}
                    </div>
                  </div>
                  <Link
                    href={`/product/${featuredProduct.id}`}
                    className="shrink-0 rounded-full border border-black/10 px-3 py-1.5 text-[11px] font-semibold hover:border-[#171613]"
                  >
                    View
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section className="container mt-10 sm:mt-14">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: content.trust1Title,
                copy: content.trust1Copy,
              },
              {
                icon: PackageOpen,
                title: content.trust2Title,
                copy: content.trust2Copy,
              },
              {
                icon: Truck,
                title: content.trust3Title,
                copy: content.trust3Copy,
              },
              {
                icon: LockKeyhole,
                title: content.trust4Title,
                copy: content.trust4Copy,
              },
            ]
              .filter(item => item.title || item.copy)
              .map(({ icon: Icon, title, copy }) => (
                <div
                  key={title}
                  className="rounded-xl border border-black/[0.06] bg-white p-4"
                >
                  <Icon
                    size={18}
                    strokeWidth={1.6}
                    className="text-[#a4824e]"
                  />
                  <div className="mt-3 text-xs font-semibold">{title}</div>
                  <div className="mt-1 text-[11px] leading-relaxed text-[#8a8378]">
                    {copy}
                  </div>
                </div>
              ))}
          </div>
        </section>

        <section
          id="collection"
          className="container scroll-mt-24 py-12 md:py-16"
        >
          <SectionHeading
            eyebrow={content.collectionEyebrow}
            title={content.collectionTitle}
            description={content.collectionDescription}
            action="View all"
          />
          <div className="mb-5 flex items-center gap-1.5 overflow-x-auto scroll-hide pb-1">
            {filters.map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  activeFilter === filter
                    ? "border-[#171613] bg-[#171613] text-white"
                    : "border-black/10 text-[#6f6a61] hover:border-black/30"
                }`}
              >
                {filter}
              </button>
            ))}
            <span className="ml-auto hidden text-[11px] text-[#a39a8c] sm:block">
              {filteredProducts.length} compositions
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.slice(0, 4).map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={addToCart}
                onWish={toggleWishlist}
                wished={wishlistIds.includes(product.id)}
              />
            ))}
          </div>
          {productsLoading && (
            <div className="rounded-xl border border-dashed border-black/10 py-12 text-center text-sm text-[#7a746a]">
              Finding the edit…
            </div>
          )}
          {productsError && (
            <div
              role="alert"
              className="rounded-xl border border-[#b04a37]/20 bg-[#f9efeb] p-5 text-center text-sm text-[#8a4030]"
            >
              The fragrance edit could not load.{" "}
              <button
                type="button"
                onClick={() => void refetchProducts()}
                className="ml-1 font-semibold underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          )}
          {!productsLoading &&
            !productsError &&
            filteredProducts.length === 0 && (
              <div className="rounded-xl border border-dashed border-black/10 py-14 text-center text-sm text-[#7a746a]">
                {products.length === 0
                  ? "No fragrances are listed right now."
                  : "No compositions found. Try a different note or mood."}
                {search.trim() !== "" && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="mt-3 text-xs font-semibold text-[#8a7351] underline underline-offset-4"
                    >
                      Clear search
                    </button>
                  </div>
                )}
              </div>
            )}
        </section>

        {activeDeals.length > 0 && (
          <section
            aria-labelledby="current-deals-title"
            className="container pb-12 md:pb-16"
          >
            <div className="mb-5">
              <div className="eyebrow">Current offers</div>
              <h2
                id="current-deals-title"
                className="mt-2 font-serif text-[clamp(1.75rem,3.2vw,2.6rem)] leading-tight tracking-[-.02em]"
              >
                While they last.
              </h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {activeDeals.map(deal => (
                <article
                  key={deal.code}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-black/[0.07] bg-[#f4efe3] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#8a7351]">
                      {deal.type === "flat"
                        ? `৳${deal.value.toLocaleString("en-BD")} off`
                        : `${deal.value}% off`}
                    </div>
                    <div className="mt-1.5 font-serif text-xl">
                      Use{" "}
                      <span className="font-semibold tracking-[.06em]">
                        {deal.code}
                      </span>{" "}
                      at checkout
                    </div>
                    <div className="mt-1.5 text-xs text-[#7a746a]">
                      {deal.minSubtotal > 0
                        ? `Minimum order ৳${deal.minSubtotal.toLocaleString("en-BD")}`
                        : "No minimum order"}
                      {deal.expiresAt
                        ? ` · Ends ${new Date(deal.expiresAt).toLocaleDateString("en-GB")}`
                        : " · No expiry"}
                    </div>
                  </div>
                  <Link
                    href="/collection"
                    className="secondary-button shrink-0 self-start sm:self-auto"
                  >
                    Shop collection <ArrowRight size={13} />
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        <Finder
          onAdd={addToCart}
          products={products}
          eyebrow={content.finderEyebrow}
          title={content.finderTitle}
          description={content.finderDescription}
        />

        <section id="story" className="container scroll-mt-24 pb-12 md:pb-16">
          <div className="grid overflow-hidden rounded-2xl border border-black/[0.07] bg-white md:grid-cols-2">
            <div className="relative min-h-[320px] bg-[#e9e3d7] md:min-h-[420px]">
              {content.storyImage ? (
                <img
                  src={imageUrl(content.storyImage, 1200)}
                  alt={content.storyTitle}
                  onError={event => {
                    event.currentTarget.style.visibility = "hidden";
                  }}
                  className="h-full w-full object-cover"
                />
              ) : null}
              {content.storyBadge ? (
                <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.12em] backdrop-blur">
                  {content.storyBadge}
                </div>
              ) : null}
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="eyebrow">{content.storyEyebrow}</div>
              <h2 className="mt-2 max-w-md font-serif text-3xl leading-[1.1] tracking-[-.025em] sm:text-4xl">
                {content.storyTitle}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#7a746a]">
                {content.storyBody}
              </p>
              <Link
                href="/about"
                className="mt-6 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#8a7351] hover:text-[#171613]"
              >
                Read our story <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </section>

        {categories.length > 0 && (
          <section
            id="categories"
            className="container scroll-mt-24 pb-12 md:pb-16"
          >
            <SectionHeading
              eyebrow={content.categoriesEyebrow}
              title={content.categoriesTitle}
              description={content.categoriesDescription}
            />
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
              {categories.map(({ name, product }) => {
                const count = products.filter(
                  item =>
                    (item.vibe?.trim() || item.family.split("/")[0]?.trim()) ===
                    name
                ).length;
                return (
                  <a
                    key={name}
                    href="#collection"
                    onClick={() => setActiveFilter(name)}
                    className="group relative overflow-hidden rounded-xl border border-black/[0.06]"
                    style={{ backgroundColor: product.tone }}
                  >
                    <div className="aspect-[.9] overflow-hidden">
                      <img
                        src={imageUrl(product.image, 700)}
                        alt={`${product.brand} ${product.name}`}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                    <div className="absolute inset-x-3 bottom-3 text-white">
                      <div className="font-serif text-xl">{name}</div>
                      <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[.1em] text-white/80">
                        {count} {count === 1 ? "composition" : "compositions"}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {products.length > 4 && (
          <section className="container pb-12 md:pb-16">
            <SectionHeading
              eyebrow={content.moreEyebrow}
              title={content.moreTitle}
              action="Browse all"
            />
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3">
              {products.slice(4, 7).map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={addToCart}
                  onWish={toggleWishlist}
                  wished={wishlistIds.includes(product.id)}
                />
              ))}
            </div>
          </section>
        )}

        <section className="container pb-12 md:pb-16">
          <div className="mb-5">
            <div className="eyebrow">{content.whyEyebrow}</div>
            <h2 className="mt-2 max-w-xl font-serif text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.1] tracking-[-.025em]">
              {content.whyTitle}
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#7a746a]">
              {content.whyBody}
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { title: content.why1Title, copy: content.why1Copy },
              { title: content.why2Title, copy: content.why2Copy },
              { title: content.why3Title, copy: content.why3Copy },
            ]
              .filter(item => item.title || item.copy)
              .map((item, index) => (
                <article
                  key={item.title || index}
                  className="rounded-xl border border-black/[0.07] bg-white p-5"
                >
                  <div className="eyebrow">0{index + 1}</div>
                  <h3 className="mt-2 font-serif text-xl leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#7a746a]">
                    {item.copy}
                  </p>
                </article>
              ))}
          </div>
        </section>

        <section className="container pb-4 md:pb-8">
          <div className="rounded-2xl border border-[#b08c4f]/20 bg-[#f2ecdf] p-6 sm:p-8 md:p-10">
            <div className="grid gap-6 md:grid-cols-[1fr_.8fr] md:items-end">
              <div>
                <div className="eyebrow text-[#8a7351]">
                  {content.ctaEyebrow}
                </div>
                <h2 className="mt-2 max-w-lg font-serif text-3xl leading-[1.1] tracking-[-.025em] text-[#252017] sm:text-4xl">
                  {content.ctaTitle}
                </h2>
              </div>
              <div>
                <p className="mb-5 max-w-sm text-sm leading-relaxed text-[#5f5647]">
                  {content.ctaBody}
                </p>
                <Link
                  href={content.ctaHref || "/contact"}
                  className="primary-button dark"
                >
                  {content.ctaLabel} <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-12 border-t border-black/[0.07] bg-white/60">
        <div className="container py-12">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8">
            <div>
              <Logo />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#7a746a]">
                {content.footerTagline}
              </p>
              <div className="mt-5 flex items-center gap-1.5">
                <SocialLinks dark={false} />
                {supportEmail && (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="icon-button"
                    aria-label="Email"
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
                <Link href="/refund-policy" className="hover:text-[#171613]">
                  Refund &amp; exchange
                </Link>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a39a8c]">
                Keep in touch
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#7a746a]">
                Questions, recommendations or just want to talk perfume?
              </p>
              {supportEmail && (
                <a
                  href={`mailto:${supportEmail}`}
                  className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[#8a7351] hover:text-[#171613]"
                >
                  {supportEmail} <ArrowUpRight size={13} />
                </a>
              )}
              <div className="mt-4 flex gap-4 text-sm text-[#5f5a51]">
                <Link href="/account" className="hover:text-[#171613]">
                  Account
                </Link>
                <Link href="/wishlist" className="hover:text-[#171613]">
                  Wishlist
                </Link>
                <Link href="/contact" className="hover:text-[#171613]">
                  Contact
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col justify-between gap-2 border-t border-black/[0.07] pt-5 text-[11px] text-[#a39a8c] md:flex-row">
            <span>
              © {new Date().getFullYear()} UKIZ-BD. Made with intention.
            </span>
            <span>{content.footerNote}</span>
          </div>
        </div>
      </footer>

      {cartOpen && (
        <>
          <button
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px]"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart overlay"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="home-cart-title"
            tabIndex={-1}
            className="fixed right-0 top-0 z-[60] flex h-full w-full max-w-md flex-col bg-[#fbfaf6] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4 sm:px-6">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[.13em] text-[#a39a8c]">
                  Your bag
                </div>
                <h2 id="home-cart-title" className="mt-0.5 font-serif text-2xl">
                  {cartCount} item{cartCount === 1 ? "" : "s"}
                </h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X size={17} />
              </button>
            </div>

            <div className="scroll-hide flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-[#f1ede4] text-[#a4824e]">
                    <ShoppingBag size={22} />
                  </div>
                  <h3 className="font-serif text-2xl">Your bag is empty.</h3>
                  <p className="mt-2 max-w-xs text-sm text-[#7a746a]">
                    Add a composition and make it yours.
                  </p>
                  <a
                    href="#collection"
                    onClick={() => setCartOpen(false)}
                    className="primary-button dark mt-6"
                  >
                    Explore the edit <ArrowRight size={14} />
                  </a>
                </div>
              ) : (
                <div className="grid gap-5">
                  {cart.map(item => (
                    <div key={cartLineKey(item)} className="flex gap-3.5">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={event => {
                          event.currentTarget.style.visibility = "hidden";
                        }}
                        className="h-24 w-20 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] uppercase tracking-[.1em] text-[#8a7351]">
                          {item.brand}
                        </div>
                        <div className="mt-0.5 truncate font-serif text-lg">
                          {item.name}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {item.sizes.map(s => {
                            const st = stockForSize(item, s);
                            const out = st === 0;
                            const active = s === item.size;
                            return (
                              <button
                                key={s}
                                disabled={out}
                                onClick={() => {
                                  if (!updateSize(cartLineKey(item), s))
                                    toast.error("That size is out of stock.");
                                }}
                                className={`rounded-md border px-2 py-0.5 text-[10px] ${
                                  active
                                    ? "border-[#171613] bg-[#171613] text-white"
                                    : out
                                      ? "border-black/10 text-black/25 line-through"
                                      : "border-black/10 text-[#6f6a61]"
                                }`}
                              >
                                {s} · {money(priceForSize(item, s))}
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-1.5 text-[11px] text-[#8a8378]">
                          {(() => {
                            const st = stockForSize(item, item.size);
                            if (st === 0) return "Out of stock";
                            if (st !== undefined && st <= 5)
                              return `Only ${st} left`;
                            return "In stock";
                          })()}{" "}
                          · {money(item.price)}
                        </div>
                        {hasPremium(item) &&
                          (premiumAvailable(item) || item.premium ? (
                            <button
                              onClick={() => {
                                if (!togglePremium(cartLineKey(item)))
                                  toast.error(
                                    "The premium bottle is out of stock."
                                  );
                              }}
                              className={`mt-2 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left ${
                                item.premium
                                  ? "border-[#b08c4f] bg-[#f7f0e2]"
                                  : "border-black/10 bg-white"
                              }`}
                            >
                              <span className="text-[10px] font-semibold uppercase tracking-[.08em]">
                                {item.premium ? "✓ " : "+ "}
                                {item.premiumName}
                              </span>
                              <span className="text-[10px] text-[#8a8378]">
                                +{money(item.premiumPrice ?? 0)}
                              </span>
                            </button>
                          ) : (
                            <div className="mt-2 rounded-lg border border-black/10 px-3 py-2 text-[10px] uppercase tracking-[.08em] text-black/30">
                              {item.premiumName} · Sold out
                            </div>
                          ))}
                        <div className="mt-2.5 flex items-center gap-1.5">
                          <button
                            onClick={() => updateQuantity(item, -1)}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-black/10"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-5 text-center text-xs">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item, 1)}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-black/10"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                          <button
                            onClick={() => removeFromCart(item)}
                            className="ml-1.5 text-[11px] text-[#a0604e] hover:text-[#7a4030]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="shrink-0 text-right text-sm font-semibold">
                        {money(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-black/[0.07] px-5 py-4 sm:px-6">
                <div className="flex justify-between text-sm">
                  <span className="text-[#7a746a]">Subtotal</span>
                  <span className="font-semibold">{money(cartTotal)}</span>
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-[#a39a8c]">
                  <span>Delivery</span>
                  <span>
                    {cartTotal >= freeThreshold
                      ? "Complimentary"
                      : "Calculated at checkout"}
                  </span>
                </div>
                <button
                  onClick={() =>
                    requireAuth(() => setLocation("/checkout"), "/checkout")
                  }
                  className="primary-button dark mt-4 w-full"
                >
                  Continue to checkout <ArrowRight size={14} />
                </button>
                <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[.1em] text-[#a39a8c]">
                  <Check size={12} className="text-[#a4824e]" /> Secure, simple
                  checkout
                </div>
              </div>
            )}
          </aside>
        </>
      )}

      <PromoPopup content={content} delayMs={popupDelayMs} />
    </div>
  );
}
