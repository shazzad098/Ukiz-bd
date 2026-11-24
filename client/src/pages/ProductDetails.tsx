import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Link, useLocation, useParams } from "wouter";
import { toast } from "sonner";
import StorefrontLayout from "@/components/StorefrontLayout";
import { money } from "./Home";
import {
  hasPremium,
  premiumAvailable,
  priceForSize,
  stockForSize,
  unitPrice,
  useProducts,
} from "@/lib/products";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import NotFound from "./NotFound";
import { usePageSeo } from "@/components/Seo";
import { imageSrcSet, imageUrl } from "@/lib/images";

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { addItem } = useCart();
  const { has: isSaved, toggle: toggleSaved } = useWishlist();
  const { products, isLoading, isError, refetch } = useProducts();
  const product = products.find(item => item.id === id);
  const [size, setSize] = useState(product?.sizes[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [premium, setPremium] = useState(false);
  const firstSize = product?.sizes[0] ?? "";
  const selectedStock =
    product && product.sizes.includes(size) ? stockForSize(product, size) : 0;
  const maxQuantity =
    product && product.sizes.includes(size)
      ? premium
        ? Math.min(
            selectedStock ?? Number.POSITIVE_INFINITY,
            product.premiumStock ?? 0
          )
        : (selectedStock ?? Number.POSITIVE_INFINITY)
      : 0;
  const saved = product ? isSaved(product.id) : false;

  usePageSeo({
    title: product
      ? `${product.name} by ${product.brand} — UKIZ-BD`
      : "Fragrance — UKIZ-BD",
    description: product
      ? `${product.name}: authentic ${product.family.toLowerCase()} fragrance decant with nationwide delivery in Bangladesh.`
      : "Authentic fragrance decants in Bangladesh.",
    canonicalPath: `/product/${id ?? ""}`,
    image: product?.image,
  });

  useEffect(() => {
    setSize(firstSize);
    setQuantity(1);
    setPremium(false);
  }, [firstSize, product?.id]);

  useEffect(() => {
    setQuantity(current =>
      maxQuantity === 0 ? 1 : Math.min(current, maxQuantity)
    );
  }, [maxQuantity]);

  if (isLoading && !product) {
    return (
      <StorefrontLayout
        eyebrow="Composition / Loading"
        title="Finding your scent."
      >
        <section className="container pb-14">
          <p className="text-sm text-[#7a746a]">Loading composition…</p>
        </section>
      </StorefrontLayout>
    );
  }
  if (isError && !product) {
    return (
      <StorefrontLayout
        eyebrow="Composition / Unavailable"
        title="The edit is taking a moment."
      >
        <section className="container pb-14">
          <div
            role="alert"
            className="rounded-xl border border-[#b04a37]/20 bg-[#f9efeb] p-5 text-sm text-[#8a4030]"
          >
            We could not load this fragrance.{" "}
            <button
              type="button"
              onClick={() => void refetch()}
              className="ml-1 font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        </section>
      </StorefrontLayout>
    );
  }
  if (!product) return <NotFound />;

  const addToBag = () => {
    if (maxQuantity === 0 || !addItem(product, size, quantity, premium)) {
      toast.error("This size is currently out of stock.");
      return;
    }
    toast.success(`${product.name} added to your bag.`);
    setLocation("/cart");
  };

  return (
    <StorefrontLayout
      eyebrow={`Composition / ${product.brand}`}
      title={product.name}
    >
      <section className="container pb-14">
        <div className="grid gap-8 md:grid-cols-[1.05fr_.95fr] md:items-start lg:gap-12">
          <figure
            className="relative aspect-[.9] overflow-hidden rounded-2xl border border-black/[0.07] bg-[#e9e3d7] md:sticky md:top-20"
            style={{ backgroundColor: product.tone }}
          >
            {product.image ? (
              <img
                src={imageUrl(product.image, 1200)}
                srcSet={imageSrcSet(product.image)}
                onError={event => {
                  event.currentTarget.style.visibility = "hidden";
                }}
                sizes="(min-width: 768px) 50vw, 95vw"
                alt={`${product.brand} ${product.name} fragrance bottle`}
                className="h-full w-full object-cover"
                fetchPriority="high"
                decoding="async"
              />
            ) : null}
            {product.badge && (
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.1em] backdrop-blur">
                {product.badge}
              </figcaption>
            )}
          </figure>

          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="eyebrow">{product.brand}</div>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#7a746a]">
                  A considered composition built around{" "}
                  {product.notes.toLowerCase()}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const added = toggleSaved(product.id);
                  toast.success(
                    added
                      ? "Saved to your wishlist."
                      : "Removed from your wishlist."
                  );
                }}
                className={`icon-button shrink-0 border border-black/10 ${saved ? "text-[#a4824e]" : ""}`}
                aria-label={
                  saved
                    ? `Remove ${product.name} from wishlist`
                    : `Add ${product.name} to wishlist`
                }
                aria-pressed={saved}
              >
                <Heart size={16} fill={saved ? "currentColor" : "none"} />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="store-chip border border-black/[0.06]">
                {product.family}
              </span>
              {product.vibe && (
                <span className="store-chip border border-black/[0.06]">
                  {product.vibe}
                </span>
              )}
              {product.type && (
                <span className="store-chip border border-black/[0.06]">
                  {product.type}
                </span>
              )}
            </div>

            <div className="mt-6 rounded-xl border border-black/[0.07] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#8a8378]">
                  Choose your size
                </span>
                <span className="font-serif text-xl">
                  {product.sizes.length > 0
                    ? money(unitPrice(product, size, premium))
                    : "Unavailable"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {product.sizes.length === 0 ? (
                  <p className="text-sm text-[#7a746a]">
                    No purchasable size has been configured yet.
                  </p>
                ) : (
                  product.sizes.map(item => {
                    const stock = stockForSize(product, item);
                    const out = stock === 0;
                    return (
                      <button
                        type="button"
                        key={item}
                        disabled={out}
                        onClick={() => setSize(item)}
                        aria-pressed={size === item}
                        className={`min-h-10 rounded-lg border px-3 py-2 text-xs transition-colors ${
                          size === item
                            ? "border-[#171613] bg-[#171613] text-white"
                            : out
                              ? "border-black/10 text-black/30 line-through"
                              : "border-black/10 text-[#5f5a51] hover:border-black/30"
                        }`}
                      >
                        {item} · {money(priceForSize(product, item))}
                        {stock !== undefined
                          ? out
                            ? " · Out"
                            : stock <= 5
                              ? ` · ${stock} left`
                              : ""
                          : ""}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {hasPremium(product) &&
              (premiumAvailable(product) ? (
                <button
                  type="button"
                  onClick={() => setPremium(value => !value)}
                  aria-pressed={premium}
                  className={`mt-3 flex min-h-14 w-full items-center justify-between rounded-xl border px-4 py-3 text-left ${
                    premium
                      ? "border-[#b08c4f] bg-[#f7f0e2]"
                      : "border-black/[0.08] bg-white hover:border-black/25"
                  }`}
                >
                  <span>
                    <span className="block text-[10px] font-semibold uppercase tracking-[.12em]">
                      {premium ? "✓ " : "+ "}Add {product.premiumName}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#8a8378]">
                      Premium bottle · {product.premiumStock} available
                    </span>
                  </span>
                  <span className="text-sm font-semibold">
                    +{money(product.premiumPrice ?? 0)}
                  </span>
                </button>
              ) : (
                <div className="mt-3 rounded-xl border border-black/[0.07] bg-white px-4 py-3 text-[10px] uppercase tracking-[.1em] text-[#a39a8c]">
                  {product.premiumName} · Sold out
                </div>
              ))}

            <div className="mt-4 flex items-center gap-2">
              <div
                className="flex items-center rounded-lg border border-black/10 bg-white"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  onClick={() => setQuantity(value => Math.max(1, value - 1))}
                  className="grid h-11 w-10 place-items-center text-[#5f5a51]"
                  aria-label="Decrease quantity"
                >
                  <Minus size={13} />
                </button>
                <span className="w-7 text-center text-sm" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(value => Math.min(value + 1, maxQuantity))
                  }
                  disabled={quantity >= maxQuantity}
                  className="grid h-11 w-10 place-items-center text-[#5f5a51] disabled:cursor-not-allowed disabled:text-black/25"
                  aria-label="Increase quantity"
                >
                  <Plus size={13} />
                </button>
              </div>
              <button
                type="button"
                onClick={addToBag}
                disabled={maxQuantity === 0}
                className="primary-button dark min-h-11 flex-1 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {maxQuantity === 0 ? "Out of stock" : "Add to bag"}{" "}
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="mt-4 grid gap-2.5 rounded-xl border border-black/[0.07] bg-white p-4 text-[11px] leading-relaxed text-[#7a746a]">
              <div className="flex gap-2.5">
                <ShieldCheck
                  size={15}
                  className="mt-0.5 shrink-0 text-[#a4824e]"
                />{" "}
                Authentic product, carefully packed
              </div>
              <div className="flex gap-2.5">
                <Truck size={15} className="mt-0.5 shrink-0 text-[#a4824e]" />{" "}
                Ships nationwide from Dhaka
              </div>
              <div className="flex gap-2.5">
                <Check size={15} className="mt-0.5 shrink-0 text-[#a4824e]" />{" "}
                Decant policy: unbox in front of rider — exchange only for
                damage / wrong item.{" "}
                <Link
                  href="/refund-policy"
                  className="shrink-0 font-semibold text-[#8a7351] underline underline-offset-2"
                >
                  Details
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 border-t border-black/[0.07] pt-8 md:grid-cols-[.4fr_1.6fr]">
          <div className="eyebrow">The scent profile</div>
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <div className="text-[10px] uppercase tracking-[.1em] text-[#a39a8c]">
                Family
              </div>
              <div className="mt-1 font-serif text-xl">{product.family}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[.1em] text-[#a39a8c]">
                Notes
              </div>
              <div className="mt-1 font-serif text-xl">{product.notes}</div>
            </div>
            {product.vibe && (
              <div>
                <div className="text-[10px] uppercase tracking-[.1em] text-[#a39a8c]">
                  Wear it
                </div>
                <div className="mt-1 font-serif text-xl">{product.vibe}</div>
              </div>
            )}
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
