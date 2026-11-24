import { useMemo, useState } from "react";
import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Link } from "wouter";
import StorefrontLayout from "@/components/StorefrontLayout";
import { money } from "./Home";
import {
  fromPrice,
  maxPrice,
  useProducts,
  type StoreProduct,
} from "@/lib/products";
import { imageSrcSet, imageUrl } from "@/lib/images";

type SortKey = "price-asc" | "price-desc" | "newest" | "oldest";

const SORT_LABELS: Record<SortKey, string> = {
  "price-asc": "Price: Low to high",
  "price-desc": "Price: High to low",
  newest: "Newest first",
  oldest: "Oldest first",
};

function uniqueSorted(values: (string | undefined | null)[]): string[] {
  const out: string[] = [];
  values.forEach(v => {
    const t = (v ?? "").trim();
    if (t && out.indexOf(t) === -1) out.push(t);
  });
  return out.sort();
}

function toggleInSet(set: Set<string>, value: string): Set<string> {
  const next = new Set<string>();
  set.forEach(v => next.add(v));
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

function FilterGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: Set<string>;
  onToggle: (value: string) => void;
}) {
  if (options.length === 0) return null;
  return (
    <div className="border-b border-black/[0.06] py-4 first:pt-0 last:border-b-0">
      <div className="mb-2.5 text-[10px] font-semibold uppercase tracking-[.12em] text-[#a39a8c]">
        {title}
      </div>
      <div className="grid gap-2">
        {options.map(option => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-[#5f5a51]"
          >
            <input
              type="checkbox"
              checked={selected.has(option)}
              onChange={() => onToggle(option)}
              className="h-3.5 w-3.5 rounded border-black/20 accent-[#171613]"
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function Collection() {
  const { products, isLoading, isError, refetch } = useProducts();
  const [query, setQuery] = useState(
    () => new URLSearchParams(window.location.search).get("search") ?? ""
  );
  const [brands, setBrands] = useState<Set<string>>(new Set());
  const [audiences, setAudiences] = useState<Set<string>>(new Set());
  const [vibes, setVibes] = useState<Set<string>>(new Set());
  const [types, setTypes] = useState<Set<string>>(new Set());
  const [minInput, setMinInput] = useState("");
  const [maxInput, setMaxInput] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const brandOptions = useMemo(
    () => uniqueSorted(products.map(p => p.brand)),
    [products]
  );
  const audienceOptions = useMemo(
    () => uniqueSorted(products.map(p => p.audience ?? "Unisex")),
    [products]
  );
  const vibeOptions = useMemo(
    () => uniqueSorted(products.map(p => p.vibe)),
    [products]
  );
  const typeOptions = useMemo(
    () => uniqueSorted(products.map(p => p.type)),
    [products]
  );
  const priceBounds = useMemo(() => {
    if (products.length === 0) return { lo: 0, hi: 10000 };
    const los = products.map(fromPrice);
    const his = products.map(maxPrice);
    return { lo: Math.min(...los), hi: Math.max(...his) };
  }, [products]);

  const activeFilterCount =
    brands.size +
    audiences.size +
    vibes.size +
    types.size +
    (minInput ? 1 : 0) +
    (maxInput ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const clearAll = () => {
    setBrands(new Set());
    setAudiences(new Set());
    setVibes(new Set());
    setTypes(new Set());
    setMinInput("");
    setMaxInput("");
    setQuery("");
    setSort("newest");
  };

  const visible = useMemo(() => {
    const min =
      minInput === "" ? Number.NEGATIVE_INFINITY : Number(minInput) || 0;
    const max =
      maxInput === "" ? Number.POSITIVE_INFINITY : Number(maxInput) || 0;
    const q = query.trim().toLowerCase();
    const filtered = products.filter(product => {
      if (brands.size > 0 && !brands.has(product.brand)) return false;
      if (audiences.size > 0 && !audiences.has(product.audience ?? "Unisex"))
        return false;
      if (vibes.size > 0 && !vibes.has((product.vibe ?? "").trim()))
        return false;
      if (types.size > 0 && !types.has((product.type ?? "").trim()))
        return false;
      // price-range overlap: product visible when its range touches the filter range
      if (!(fromPrice(product) <= max && maxPrice(product) >= min))
        return false;
      if (
        q &&
        !`${product.name} ${product.brand} ${product.notes} ${product.vibe ?? ""} ${product.type ?? ""}`
          .toLowerCase()
          .includes(q)
      )
        return false;
      return true;
    });
    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => fromPrice(a) - fromPrice(b));
        break;
      case "price-desc":
        sorted.sort((a, b) => fromPrice(b) - fromPrice(a));
        break;
      case "newest":
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime()
        );
        break;
      case "oldest":
        sorted.sort(
          (a, b) =>
            new Date(a.createdAt ?? 0).getTime() -
            new Date(b.createdAt ?? 0).getTime()
        );
        break;
      default:
        break;
    }
    return sorted;
  }, [
    products,
    brands,
    audiences,
    vibes,
    types,
    minInput,
    maxInput,
    query,
    sort,
  ]);

  const filters = (
    <div>
      <div className="flex items-center gap-3 border-b border-black/10 pb-5">
        <Search size={16} className="shrink-0 text-[#95866c]" />
        <input
          type="search"
          aria-label="Search scent, note or fragrance house"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search note or house"
          className="w-full bg-transparent text-sm outline-none placeholder:text-[#9a948a]"
        />
      </div>
      <div className="py-2">
        <FilterGroup
          title="Brand"
          options={brandOptions}
          selected={brands}
          onToggle={v => setBrands(s => toggleInSet(s, v))}
        />
        <FilterGroup
          title="For"
          options={audienceOptions}
          selected={audiences}
          onToggle={v => setAudiences(s => toggleInSet(s, v))}
        />
        <FilterGroup
          title="Vibe"
          options={vibeOptions}
          selected={vibes}
          onToggle={v => setVibes(s => toggleInSet(s, v))}
        />
        <FilterGroup
          title="Type"
          options={typeOptions}
          selected={types}
          onToggle={v => setTypes(s => toggleInSet(s, v))}
        />
        <div className="border-b border-black/10 py-5 last:border-b-0">
          <div className="mb-3 text-xs font-bold uppercase tracking-[.13em] text-[#5c584f]">
            Price range (৳)
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              value={minInput}
              onChange={e => setMinInput(e.target.value)}
              placeholder={String(priceBounds.lo)}
              className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-[#9a948a]"
            />
            <span className="text-[#9a948a]">–</span>
            <input
              type="number"
              min={0}
              value={maxInput}
              onChange={e => setMaxInput(e.target.value)}
              placeholder={String(priceBounds.hi)}
              className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-[#9a948a]"
            />
          </div>
        </div>
      </div>
      {activeFilterCount > 0 && (
        <button
          onClick={clearAll}
          className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-[#9b6d5d]"
        >
          <RotateCcw size={12} /> Clear all ({activeFilterCount})
        </button>
      )}
    </div>
  );

  const productCard = (product: StoreProduct) => (
    <article key={product.id} className="group min-w-0">
      <Link href={`/product/${product.id}`} className="block">
        <div
          className="relative aspect-[.85] overflow-hidden rounded-xl border border-black/[0.06]"
          style={{ backgroundColor: product.tone }}
        >
          {product.image ? (
            <img
              src={imageUrl(product.image, 900)}
              srcSet={imageSrcSet(product.image)}
              onError={event => {
                event.currentTarget.style.visibility = "hidden";
              }}
              sizes="(min-width: 1024px) 28vw, (min-width: 768px) 32vw, 46vw"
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
        </div>
        <div className="flex items-start justify-between gap-2 pt-3">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#8a7351]">
              {product.brand}
            </div>
            <h2 className="mt-0.5 truncate font-serif text-lg leading-snug">
              {product.name}
            </h2>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-[9px] uppercase tracking-[.1em] text-[#a39a8c]">
              From
            </div>
            <div className="text-sm font-semibold">
              {money(fromPrice(product))}
            </div>
          </div>
        </div>
        <p className="mt-1 truncate text-xs text-[#8a8378]">
          {product.family} · {product.notes}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {product.audience && product.audience !== "Unisex" && (
            <span className="rounded-md bg-[#f1ede4] px-1.5 py-0.5 text-[10px] text-[#6f6a61]">
              {product.audience}
            </span>
          )}
          {product.vibe && (
            <span className="rounded-md bg-[#f1ede4] px-1.5 py-0.5 text-[10px] text-[#6f6a61]">
              {product.vibe}
            </span>
          )}
          {product.type && (
            <span className="rounded-md bg-[#f1ede4] px-1.5 py-0.5 text-[10px] text-[#6f6a61]">
              {product.type}
            </span>
          )}
        </div>
      </Link>
    </article>
  );

  return (
    <StorefrontLayout eyebrow="Collection" title="The full edit.">
      <section className="container pb-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#8a8378]">
            {isLoading
              ? "Loading the edit…"
              : `${visible.length} of ${products.length} compositions`}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(v => !v)}
              aria-expanded={filtersOpen}
              aria-controls="shop-mobile-filters"
              className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-2 text-[11px] font-semibold md:hidden"
            >
              <SlidersHorizontal size={13} /> Filters
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </button>
            <select
              value={sort}
              onChange={e => setSort(e.target.value as SortKey)}
              className="w-auto rounded-full border border-black/10 bg-white px-3 py-2 text-[11px] font-semibold outline-none"
              aria-label="Sort products"
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map(key => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtersOpen && (
          <div
            id="shop-mobile-filters"
            className="mb-6 rounded-xl border border-black/[0.07] bg-white p-4 md:hidden"
          >
            {filters}
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-[220px_1fr] lg:gap-10">
          <aside className="hide-mobile">
            <div className="sticky top-20 rounded-xl border border-black/[0.07] bg-white p-4">
              {filters}
            </div>
          </aside>
          <div>
            {isLoading ? (
              <div
                role="status"
                className="rounded-xl border border-dashed border-black/10 py-20 text-center text-sm text-[#7a746a]"
              >
                Loading the fragrance edit…
              </div>
            ) : isError ? (
              <div
                role="alert"
                className="rounded-xl border border-[#b04a37]/20 bg-[#f9efeb] py-12 text-center text-sm text-[#8a4030]"
              >
                The fragrance edit could not load.{" "}
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="ml-1 font-semibold underline underline-offset-4"
                >
                  Try again
                </button>
              </div>
            ) : visible.length === 0 ? (
              <div className="rounded-xl border border-dashed border-black/10 py-20 text-center text-sm text-[#7a746a]">
                {products.length === 0
                  ? "No fragrances are listed right now."
                  : "No fragrances match those filters."}
                <div>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-3 text-xs font-semibold text-[#8a7351] underline underline-offset-4"
                  >
                    Clear all filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-3">
                {visible.map(productCard)}
              </div>
            )}
            <div className="mt-10 flex justify-center">
              <Link href="/finder" className="secondary-button">
                Not sure? Take the scent index <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
