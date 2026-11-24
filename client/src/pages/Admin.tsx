import { FormEvent, Fragment, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  buildSizePayload,
  minPrice,
  parseSizePrices,
  parseSizes,
  type SizeRow,
} from "@/lib/products";
import { OrderStatusPill } from "./CommercePages";
import {
  DELIVERY_ZONE_LABELS,
  deliveryFeeFor,
  paymentStatusLabel,
} from "@shared/order";
import {
  SITE_CONTENT_DEFAULTS,
  siteContentFromSettings,
  type SiteContent,
  type SiteContentKey,
} from "@shared/siteContent";
import { ImagePicker } from "@/components/ImagePicker";
import { toast } from "sonner";
import {
  ArrowRight,
  Bell,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  Eye,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Package,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";

const menu = [
  {
    label: "Overview",
    path: "/admin",
    icon: LayoutDashboard,
    group: "Commerce",
    title: "The business at a glance.",
    description:
      "Revenue, orders, customers and stock health for the selected period.",
  },
  {
    label: "Products",
    path: "/admin/products",
    icon: Package,
    group: "Commerce",
    title: "Your live catalogue.",
    description:
      "Add compositions, adjust prices and stock, and upload product pictures.",
  },
  {
    label: "Orders",
    path: "/admin/orders",
    icon: ShoppingCart,
    group: "Commerce",
    title: "Every order, end to end.",
    description:
      "Verify advance payments, move orders forward and export reports.",
  },
  {
    label: "Customers",
    path: "/admin/customers",
    icon: Users,
    group: "Commerce",
    title: "The people behind the orders.",
    description: "Accounts, contact details, orders placed and lifetime spend.",
  },
  {
    label: "Website",
    path: "/admin/website",
    icon: LayoutTemplate,
    group: "Content",
    title: "Shape the storefront.",
    description:
      "Edit the homepage hero, story, sections and the welcome discount popup.",
  },
  {
    label: "Coupons",
    path: "/admin/coupons",
    icon: Tag,
    group: "Content",
    title: "Discounts, in your control.",
    description:
      "Create codes, set minimums and decide when each offer expires.",
  },
  {
    label: "Inbox",
    path: "/admin/contacts",
    icon: Mail,
    group: "Content",
    title: "Messages from the shop.",
    description: "Read contact-form notes and mark them new, read or resolved.",
  },
  {
    label: "Settings",
    path: "/admin/settings",
    icon: Settings,
    group: "System",
    title: "How the shop runs.",
    description:
      "Payment number, support contacts, announcement strip and delivery rules.",
  },
] as const;
// Old URLs keep working: Inventory folded into Products (stock +/- lives in
// the table), Analytics folded into Overview (status + top products panels).
const legacyTabMap: Record<string, string> = {
  "/admin/inventory": "/admin/products",
  "/admin/analytics": "/admin",
};
const statusOptions = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function AdminLogin() {
  const [, setLocation] = useLocation();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const utils = trpc.useUtils();
  const login = trpc.admin.login.useMutation({
    onSuccess: async () => {
      toast.success("Welcome to the UKIZ-BD control room.");
      await utils.admin.me.invalidate();
      setLocation("/admin");
    },
    onError: () => toast.error("That admin ID or password is not correct."),
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate({ id, password });
  };
  return (
    <div className="admin-shell flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 flex items-center gap-3">
          <img
            src="/ukiz-bd-logo.png"
            alt="UKIZ-BD logo"
            className="h-10 w-10 rounded-full border border-black/[0.07] object-cover"
          />
          <div>
            <div className="text-[12px] font-extrabold tracking-[.22em]">
              UKIZ-BD
            </div>
            <div className="text-[10px] uppercase tracking-[.16em] text-[#a0917a]">
              Admin console
            </div>
          </div>
        </div>
        <div className="admin-card p-6 sm:p-8">
          <h1 className="font-serif text-2xl tracking-[-.02em]">Sign in</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#7a746a]">
            Manage orders, products and the storefront.
          </p>
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <label className="admin-label">
              Admin ID
              <input
                value={id}
                onChange={event => setId(event.target.value)}
                autoComplete="username"
                required
                className="admin-input"
              />
            </label>
            <label className="admin-label">
              Password
              <input
                value={password}
                onChange={event => setPassword(event.target.value)}
                type="password"
                autoComplete="current-password"
                required
                className="admin-input"
              />
            </label>
            <button
              disabled={login.isPending}
              className="admin-btn admin-btn-primary mt-1 w-full py-2.5 disabled:opacity-50"
            >
              {login.isPending ? "Checking access..." : "Continue"}{" "}
              <ArrowRight size={14} />
            </button>
          </form>
        </div>
        <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-[#8f887d]">
          <ShieldCheck size={13} className="text-[#a4824e]" /> Session protected
          with an httpOnly cookie
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  change,
  icon: Icon,
}: {
  label: string;
  value: string;
  change: string;
  icon: typeof CircleDollarSign;
}) {
  return (
    <div className="admin-card p-4">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.11em] text-[#8f887d]">
        <Icon size={14} className="text-[#a4824e]" />
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-3 text-[1.5rem] font-semibold leading-none tracking-[-.03em]">
        {value}
      </div>
      <div className="mt-1.5 truncate text-[11px] text-[#8f887d]">{change}</div>
    </div>
  );
}

function CouponsSection() {
  const utils = trpc.useUtils();
  const list = trpc.admin.coupons.list.useQuery();
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "flat">("percent");
  const [value, setValue] = useState(10);
  const [minSubtotal, setMinSubtotal] = useState(0);
  const [expiresAt, setExpiresAt] = useState("");
  const refresh = async () => {
    await utils.admin.coupons.list.invalidate();
    await utils.coupons.activeDeals.invalidate();
  };
  const create = trpc.admin.coupons.create.useMutation({
    onSuccess: async () => {
      toast.success("Coupon created — customers can use it now.");
      setCode("");
      setType("percent");
      setValue(10);
      setMinSubtotal(0);
      setExpiresAt("");
      await refresh();
    },
    onError: error => toast.error(error.message || "Could not create coupon."),
  });
  const update = trpc.admin.coupons.update.useMutation({
    onSuccess: async () => {
      toast.success("Coupon updated.");
      await refresh();
    },
    onError: () => toast.error("Could not update coupon."),
  });
  const remove = trpc.admin.coupons.remove.useMutation({
    onSuccess: async () => {
      toast.success("Coupon deleted.");
      await refresh();
    },
    onError: () => toast.error("Could not delete coupon."),
  });
  const submit = () => {
    if (!code.trim()) {
      toast.error("Coupon code is required.");
      return;
    }
    if (!value || value < 1) {
      toast.error("Discount value must be at least 1.");
      return;
    }
    create.mutate({
      code: code.trim(),
      type,
      value: Math.floor(value),
      minSubtotal: Math.max(0, Math.floor(minSubtotal) || 0),
      expiresAt: expiresAt || undefined,
    });
  };
  const rows = list.data ?? [];
  return (
    <div className="grid gap-5">
      <section className="admin-card p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Create a coupon</h2>
          <span className="admin-chip bg-[#f1ece1] text-[#8a6f45]">
            {rows.length} total
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="admin-label">
            Code
            <input
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              placeholder="EID10"
              className="admin-input uppercase placeholder:normal-case"
            />
          </label>
          <label className="admin-label">
            Type
            <select
              value={type}
              onChange={e => setType(e.target.value as "percent" | "flat")}
              className="admin-input"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (৳)</option>
            </select>
          </label>
          <label className="admin-label">
            Value
            <input
              type="number"
              min={1}
              value={value}
              onChange={e => setValue(Number(e.target.value))}
              className="admin-input"
            />
          </label>
          <label className="admin-label">
            Min. order (৳)
            <input
              type="number"
              min={0}
              value={minSubtotal}
              onChange={e => setMinSubtotal(Number(e.target.value))}
              className="admin-input"
            />
          </label>
          <label className="admin-label">
            Expires on
            <input
              type="date"
              value={expiresAt}
              onChange={e => setExpiresAt(e.target.value)}
              className="admin-input"
            />
          </label>
          <div className="flex items-end">
            <button
              onClick={submit}
              disabled={create.isPending}
              className="admin-btn admin-btn-primary w-full"
            >
              {create.isPending ? "Creating..." : "Create coupon"}
            </button>
          </div>
        </div>
      </section>
      {list.isLoading ? (
        <div className="rounded-xl border border-dashed border-black/[0.07] py-10 text-center text-sm text-[#8f887d]">
          Loading coupons...
        </div>
      ) : list.isError ? (
        <div className="rounded-xl border border-dashed border-black/[0.07] py-10 text-center text-sm">
          <p className="text-red-600">Could not load coupons.</p>
          <button
            onClick={() => list.refetch()}
            className="admin-btn admin-btn-outline mt-3"
          >
            Retry
          </button>
        </div>
      ) : (
        <section className="admin-card overflow-hidden">
          <div className="admin-table-wrap">
            <table className="admin-table admin-table-stack">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th className="hidden xl:table-cell">Min. order</th>
                  <th className="hidden xl:table-cell">Expires</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.id}>
                    <td
                      data-label="Code"
                      className="font-bold tracking-[.06em]"
                    >
                      {row.code}
                      <div className="mt-0.5 text-[11px] font-normal tracking-normal text-[#8f887d] xl:hidden">
                        {row.minSubtotal > 0
                          ? `Min ৳${row.minSubtotal.toLocaleString("en-BD")}`
                          : "No minimum"}{" "}
                        ·{" "}
                        {row.expiresAt
                          ? new Date(row.expiresAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "No expiry"}
                      </div>
                    </td>
                    <td data-label="Discount">
                      {row.type === "flat"
                        ? `৳${row.value.toLocaleString("en-BD")}`
                        : `${row.value}%`}
                    </td>
                    <td
                      data-label="Min. order"
                      className="hidden xl:table-cell"
                    >
                      {row.minSubtotal > 0
                        ? `৳${row.minSubtotal.toLocaleString("en-BD")}`
                        : "—"}
                    </td>
                    <td data-label="Expires" className="hidden xl:table-cell">
                      {row.expiresAt
                        ? new Date(row.expiresAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "No expiry"}
                    </td>
                    <td data-label="Status">
                      <span
                        className={`admin-chip ${row.active === "yes" ? "bg-[#e8efe4] text-[#54724c]" : "bg-black/[0.06] text-[#777269]"}`}
                      >
                        {row.active === "yes" ? "Active" : "Off"}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <input
                          type="date"
                          title="Expiry date"
                          defaultValue={
                            row.expiresAt
                              ? new Date(row.expiresAt)
                                  .toISOString()
                                  .slice(0, 10)
                              : ""
                          }
                          onChange={e =>
                            update.mutate({
                              id: row.id,
                              expiresAt: e.target.value || null,
                            })
                          }
                          className="admin-input w-32 px-2 py-1 text-xs"
                        />
                        <button
                          onClick={() =>
                            update.mutate({
                              id: row.id,
                              active: row.active === "yes" ? "no" : "yes",
                            })
                          }
                          className="admin-btn admin-btn-outline px-2.5 py-1 text-[11px]"
                        >
                          {row.active === "yes" ? "Disable" : "Enable"}
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete ${row.code}?`))
                              remove.mutate({ id: row.id });
                          }}
                          className="admin-btn admin-btn-danger px-2.5 py-1 text-[11px]"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && (
            <div className="py-10 text-center text-sm text-[#8f887d]">
              No coupons yet. Create one above.
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function SettingsSection() {
  const utils = trpc.useUtils();
  const data = trpc.admin.settings.get.useQuery();
  const dbStatus = trpc.admin.settings.dbStatus.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });
  const [form, setForm] = useState({
    announcement: "",
    merchantNumber: "",
    supportEmail: "",
    supportPhone: "",
    freeThreshold: 3000,
  });
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (data.data && !dirty) {
      setForm({
        announcement: data.data.announcement ?? "",
        merchantNumber: data.data.merchantNumber ?? "",
        supportEmail: data.data.supportEmail ?? "",
        supportPhone: data.data.supportPhone ?? "",
        freeThreshold: Number(data.data.freeThreshold) || 3000,
      });
    }
  }, [data.data, dirty]);
  const save = trpc.admin.settings.save.useMutation({
    onSuccess: async () => {
      toast.success("Settings saved — live on the site now.");
      setDirty(false);
      await utils.settings.public.invalidate();
      await data.refetch();
    },
    onError: error => toast.error(error.message || "Could not save settings."),
  });
  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setDirty(true);
      setForm(f => ({
        ...f,
        [key]:
          key === "freeThreshold" ? Number(e.target.value) : e.target.value,
      }));
    };
  // ---- Validation (mirrors server zod rules) ----
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    form.supportEmail.trim()
  );
  const bdPhone = (v: string) => v.trim() === "" || /^01\d{9}$/.test(v.trim());
  const merchantValid = form.merchantNumber.trim().length >= 6;
  const phoneValid = bdPhone(form.supportPhone);
  const thresholdValid =
    Number.isFinite(form.freeThreshold) && form.freeThreshold >= 0;
  const formValid = emailValid && merchantValid && phoneValid && thresholdValid;
  const discard = () => {
    if (data.data) {
      setForm({
        announcement: data.data.announcement ?? "",
        merchantNumber: data.data.merchantNumber ?? "",
        supportEmail: data.data.supportEmail ?? "",
        supportPhone: data.data.supportPhone ?? "",
        freeThreshold: Number(data.data.freeThreshold) || 3000,
      });
    }
    setDirty(false);
  };
  const saveAll = () => {
    if (!formValid) {
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }
    save.mutate({
      announcement: form.announcement.trim(),
      merchantNumber: form.merchantNumber.trim(),
      supportEmail: form.supportEmail.trim(),
      supportPhone: form.supportPhone.trim(),
      freeThreshold: Math.max(0, Math.floor(form.freeThreshold) || 0),
    });
  };
  const threshold = Math.max(0, Math.floor(form.freeThreshold) || 0);
  const inputCls = (ok: boolean) =>
    `admin-input ${ok ? "" : "border-red-400 focus:border-red-500 focus:shadow-none"}`;
  const errCls =
    "mt-1 text-xs font-normal normal-case tracking-normal text-red-600";
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Store settings</span>
          {dirty && (
            <span className="admin-chip bg-[#f6e7e2] text-[#b04a37]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b04a37]" />
              Unsaved
            </span>
          )}
        </div>
        <div className="flex gap-2">
          {dirty && (
            <button
              onClick={discard}
              disabled={save.isPending}
              className="admin-btn admin-btn-outline disabled:opacity-50"
            >
              <RotateCcw size={13} /> Discard
            </button>
          )}
          <button
            onClick={saveAll}
            disabled={save.isPending || !dirty}
            className="admin-btn admin-btn-primary disabled:opacity-50"
          >
            {save.isPending ? "Saving..." : "Save settings"}
          </button>
        </div>
      </div>
      {data.isLoading ? (
        <div className="py-10 text-center text-sm text-[#8f887d]">
          Loading settings...
        </div>
      ) : data.isError ? (
        <div className="py-10 text-center text-sm">
          <p className="text-red-600">Could not load settings.</p>
          <button
            onClick={() => data.refetch()}
            className="mt-3 admin-btn admin-btn-outline"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {/* ---- Database ---- */}
          <section className="admin-card p-5 md:p-6">
            <div className="mb-1 flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9e1d2] text-[#a4824e]">
                <Database size={17} />
              </span>
              <div className="flex-1">
                <h3 className="font-semibold">Database</h3>
                <p className="text-xs text-[#8f887d]">
                  Where products, orders and customers are stored.
                </p>
              </div>
              {dbStatus.isLoading ? (
                <span className="rounded-full bg-black/10 px-2.5 py-1 text-xs uppercase tracking-[.08em] text-[#777269]">
                  Checking…
                </span>
              ) : dbStatus.data?.connected ? (
                <span className="rounded-full bg-[#dce8d6] px-2.5 py-1 text-xs uppercase tracking-[.08em] text-[#54724c]">
                  ● Supabase live
                </span>
              ) : (
                <span className="rounded-full bg-[#f2ddcf] px-2.5 py-1 text-xs uppercase tracking-[.08em] text-[#b04a37]">
                  ● Supabase disconnected — writes disabled
                </span>
              )}
            </div>
            {dbStatus.isError ? (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#faf9f5] px-4 py-3 text-xs">
                <span className="text-red-600">
                  Could not check the database.
                </span>
                <button
                  onClick={() => dbStatus.refetch()}
                  className="admin-btn admin-btn-outline shrink-0 px-2.5 py-1 text-[11px]"
                >
                  Retry
                </button>
              </div>
            ) : dbStatus.data && !dbStatus.data.connected ? (
              <div className="mt-4 rounded-xl bg-[#fdf6ef] px-4 py-3 text-xs leading-relaxed text-[#777269]">
                <p className="font-semibold text-[#b04a37]">
                  Supabase is not connected.
                </p>
                <p className="mt-1">{dbStatus.data.message}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => dbStatus.refetch()}
                    className="admin-input w-auto px-3 py-1.5 text-xs font-semibold hover:bg-black hover:text-white"
                  >
                    Check again
                  </button>
                </div>
                <p className="mt-2 text-xs text-[#a8a196]">
                  Fix: Supabase Dashboard → Project Settings → Database → copy
                  the Transaction-pooler URI (port 6543) into
                  <code className="mx-1 rounded bg-black/5 px-1">
                    DATABASE_URL
                  </code>
                  in
                  <code className="mx-1 rounded bg-black/5 px-1">.env</code>,
                  then restart the server.
                </p>
              </div>
            ) : dbStatus.data?.connected ? (
              <p className="mt-4 rounded-xl bg-[#f2f7f0] px-4 py-3 text-xs text-[#54724c]">
                {dbStatus.data.message}
              </p>
            ) : null}
          </section>

          {/* ---- Storefront ---- */}
          <section className="admin-card p-5 md:p-6">
            <div className="mb-1 flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9e1d2] text-[#a4824e]">
                <Megaphone size={17} />
              </span>
              <div>
                <h3 className="font-semibold">Storefront</h3>
                <p className="text-xs text-[#8f887d]">
                  Top announcement bar shown on every page.
                </p>
              </div>
            </div>
            <label className="admin-label mt-5">
              <span className="flex items-center justify-between">
                Announcement
                <span
                  className={`font-normal normal-case tracking-normal ${form.announcement.length > 300 ? "text-red-600" : "text-[#a8a196]"}`}
                >
                  {form.announcement.length}/300
                </span>
              </span>
              <textarea
                rows={2}
                maxLength={320}
                value={form.announcement}
                onChange={set("announcement")}
                placeholder="Complimentary delivery over ৳3,000 ✳ Authenticity, always"
                className={inputCls(form.announcement.length <= 300)}
              />
            </label>
            {form.announcement.length > 300 && (
              <p className={errCls}>Keep it under 300 characters.</p>
            )}
            <div className="mt-4 overflow-hidden rounded-xl border border-black/[0.07]">
              <div className="flex items-center gap-2 bg-[#1a1a18] px-4 py-2 text-xs uppercase tracking-[.13em] text-white/40">
                <Eye size={12} /> Live preview — announcement bar
              </div>
              <div className="bg-[#c7a970] px-4 py-2.5 text-center text-xs font-semibold text-[#151515]">
                {form.announcement.trim() ||
                  "Your announcement will appear here…"}
              </div>
            </div>
          </section>

          {/* ---- Payments ---- */}
          <section className="admin-card p-5 md:p-6">
            <div className="mb-1 flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9e1d2] text-[#a4824e]">
                <Wallet size={17} />
              </span>
              <div>
                <h3 className="font-semibold">Payments</h3>
                <p className="text-xs text-[#8f887d]">
                  Shown at checkout for bKash / Nagad manual payments.
                </p>
              </div>
            </div>
            <label className="admin-label mt-5 max-w-md">
              bKash / Nagad Send Money number
              <input
                value={form.merchantNumber}
                onChange={set("merchantNumber")}
                placeholder="01XXXXXXXXX"
                inputMode="tel"
                className={inputCls(merchantValid)}
              />
            </label>
            {!merchantValid && (
              <p className={errCls}>Merchant number is required.</p>
            )}
            <div className="mt-4 max-w-md overflow-hidden rounded-xl border border-black/[0.07]">
              <div className="flex items-center gap-2 bg-[#1a1a18] px-4 py-2 text-xs uppercase tracking-[.13em] text-white/40">
                <Eye size={12} /> Live preview — checkout
              </div>
              <div className="bg-[#faf9f5] px-4 py-3 text-xs leading-relaxed text-[#777269]">
                Send Money to{" "}
                <span className="font-bold text-[#151515]">
                  {form.merchantNumber.trim() || "—"}
                </span>{" "}
                (bKash / Nagad), then enter the TrxID below.
              </div>
            </div>
          </section>

          {/* ---- Support ---- */}
          <section className="admin-card p-5 md:p-6">
            <div className="mb-1 flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9e1d2] text-[#a4824e]">
                <Mail size={17} />
              </span>
              <div>
                <h3 className="font-semibold">Support</h3>
                <p className="text-xs text-[#8f887d]">
                  Contact page, footers and order invoices.
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <label className="admin-label">
                Support email
                <input
                  type="email"
                  value={form.supportEmail}
                  onChange={set("supportEmail")}
                  placeholder="hello@ukizbd.com"
                  className={inputCls(emailValid)}
                />
                {!emailValid && (
                  <span className={errCls}>Enter a valid email address.</span>
                )}
              </label>
              <label className="admin-label">
                <span className="flex items-center gap-1.5">
                  <Phone size={11} /> Support phone (optional)
                </span>
                <input
                  value={form.supportPhone}
                  onChange={set("supportPhone")}
                  placeholder="01XXXXXXXXX"
                  inputMode="tel"
                  className={inputCls(phoneValid)}
                />
                {!phoneValid && (
                  <span className={errCls}>
                    Use 11 digits starting with 01, or leave empty.
                  </span>
                )}
              </label>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {emailValid && (
                <a
                  href={`mailto:${form.supportEmail.trim()}`}
                  className="rounded-full border border-black/15 px-3 py-1.5 font-semibold hover:bg-black hover:text-white"
                >
                  ✉ {form.supportEmail.trim()}
                </a>
              )}
              {form.supportPhone.trim() && phoneValid && (
                <a
                  href={`tel:${form.supportPhone.trim()}`}
                  className="rounded-full border border-black/15 px-3 py-1.5 font-semibold hover:bg-black hover:text-white"
                >
                  ☎ {form.supportPhone.trim()}
                </a>
              )}
            </div>
          </section>

          {/* ---- Shipping ---- */}
          <section className="admin-card p-5 md:p-6">
            <div className="mb-1 flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e9e1d2] text-[#a4824e]">
                <Truck size={17} />
              </span>
              <div>
                <h3 className="font-semibold">Shipping</h3>
                <p className="text-xs text-[#8f887d]">
                  Free-delivery threshold applied at checkout.
                </p>
              </div>
            </div>
            <label className="admin-label mt-5 max-w-md">
              Free delivery over (৳)
              <input
                type="number"
                min={0}
                value={form.freeThreshold}
                onChange={set("freeThreshold")}
                className={inputCls(thresholdValid)}
              />
            </label>
            {!thresholdValid && (
              <p className={errCls}>Threshold must be 0 or more.</p>
            )}
            <div className="mt-4 grid max-w-md gap-2 text-xs">
              {(["inside", "near", "outside"] as const).map(z => {
                const fee = deliveryFeeFor(z, threshold - 1, threshold);
                return (
                  <div
                    key={z}
                    className="flex items-center justify-between rounded-xl bg-[#faf9f5] px-4 py-2.5"
                  >
                    <span className="text-[#777269]">
                      {(DELIVERY_ZONE_LABELS as Record<string, string>)[z] ?? z}
                      {" · "}৳{(threshold - 1).toLocaleString("en-BD")} order
                    </span>
                    <span className="font-bold">
                      {fee === 0 ? "Free" : `৳${fee.toLocaleString("en-BD")}`}
                    </span>
                  </div>
                );
              })}
              <p className="text-xs leading-relaxed text-[#8f887d]">
                Orders of ৳{threshold.toLocaleString("en-BD")} or more ship free
                in every zone.
              </p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Website / homepage content editor.
// Every string lives in store_settings, so publishing here updates the live
// homepage immediately (the public settings query is invalidated on save).
// ---------------------------------------------------------------------------

type ContentFieldType =
  "text" | "textarea" | "image" | "product" | "number" | "toggle";

type ContentField = {
  key: SiteContentKey;
  label: string;
  help?: string;
  type?: ContentFieldType;
  span?: 2;
};

type ContentGroup = {
  id: string;
  label: string;
  title: string;
  description: string;
  fields: ContentField[];
};

const websiteGroups: ContentGroup[] = [
  {
    id: "hero",
    label: "Hero",
    title: "The first screen.",
    description:
      "Headline, buttons and the hero image. Leave the image or product empty to use the first catalogue item automatically.",
    fields: [
      {
        key: "heroEyebrow",
        label: "Eyebrow",
        help: "Small label above the headline",
      },
      { key: "heroTitle", label: "Headline — first line" },
      {
        key: "heroTitleAccent",
        label: "Headline — gold accent",
        help: "Shown on the second line, in gold italic",
      },
      { key: "heroSubtitle", label: "Sub-headline", type: "textarea", span: 2 },
      { key: "heroPrimaryLabel", label: "Primary button label" },
      {
        key: "heroPrimaryHref",
        label: "Primary button link",
        help: "#collection, /collection or a full URL",
      },
      { key: "heroSecondaryLabel", label: "Secondary button label" },
      { key: "heroSecondaryHref", label: "Secondary button link" },
      {
        key: "heroImage",
        label: "Hero image",
        type: "image",
        span: 2,
        help: "Upload from device or paste a URL",
      },
      {
        key: "heroProductId",
        label: "Featured product",
        type: "product",
        span: 2,
      },
    ],
  },
  {
    id: "trust",
    label: "Trust strip",
    title: "The four quiet promises.",
    description:
      "The thin strip under the hero. Clear a title and copy to hide that item.",
    fields: [
      { key: "trust1Title", label: "Promise 1 — title" },
      { key: "trust1Copy", label: "Promise 1 — copy" },
      { key: "trust2Title", label: "Promise 2 — title" },
      { key: "trust2Copy", label: "Promise 2 — copy" },
      { key: "trust3Title", label: "Promise 3 — title" },
      { key: "trust3Copy", label: "Promise 3 — copy" },
      { key: "trust4Title", label: "Promise 4 — title" },
      { key: "trust4Copy", label: "Promise 4 — copy" },
    ],
  },
  {
    id: "collection",
    label: "Collection",
    title: "The edit section.",
    description: "Heading block above the four featured compositions.",
    fields: [
      { key: "collectionEyebrow", label: "Eyebrow" },
      { key: "collectionTitle", label: "Heading" },
      {
        key: "collectionDescription",
        label: "Description",
        type: "textarea",
        span: 2,
      },
    ],
  },
  {
    id: "story",
    label: "Story",
    title: "A little more than a bottle.",
    description: "The image-and-copy panel that tells the brand story.",
    fields: [
      { key: "storyEyebrow", label: "Eyebrow" },
      { key: "storyBadge", label: "Image badge" },
      { key: "storyTitle", label: "Heading", span: 2 },
      { key: "storyBody", label: "Body copy", type: "textarea", span: 2 },
      { key: "storyImage", label: "Story image", type: "image", span: 2 },
    ],
  },
  {
    id: "categories",
    label: "Families",
    title: "Shop by feeling.",
    description:
      "Heading for the fragrance-family grid (built from live products).",
    fields: [
      { key: "categoriesEyebrow", label: "Eyebrow" },
      { key: "categoriesTitle", label: "Heading" },
      {
        key: "categoriesDescription",
        label: "Description",
        type: "textarea",
        span: 2,
      },
    ],
  },
  {
    id: "finder",
    label: "Scent index",
    title: "The three-step finder.",
    description:
      "Heading block for the interactive scent matcher that recommends a composition.",
    fields: [
      { key: "finderEyebrow", label: "Eyebrow" },
      { key: "finderTitle", label: "Heading", span: 2 },
      {
        key: "finderDescription",
        label: "Description",
        type: "textarea",
        span: 2,
      },
    ],
  },
  {
    id: "more",
    label: "More to explore",
    title: "The second product row.",
    description: "Heading for the extra three compositions.",
    fields: [
      { key: "moreEyebrow", label: "Eyebrow" },
      { key: "moreTitle", label: "Heading" },
    ],
  },
  {
    id: "why",
    label: "Why UKIZ-BD",
    title: "The three reasons.",
    description:
      "Heading plus three numbered cards near the bottom of the page.",
    fields: [
      { key: "whyEyebrow", label: "Eyebrow" },
      { key: "whyTitle", label: "Heading" },
      { key: "whyBody", label: "Intro copy", type: "textarea", span: 2 },
      { key: "why1Title", label: "Card 1 — title" },
      { key: "why1Copy", label: "Card 1 — copy", type: "textarea" },
      { key: "why2Title", label: "Card 2 — title" },
      { key: "why2Copy", label: "Card 2 — copy", type: "textarea" },
      { key: "why3Title", label: "Card 3 — title" },
      { key: "why3Copy", label: "Card 3 — copy", type: "textarea" },
    ],
  },
  {
    id: "cta",
    label: "Closing CTA",
    title: "The last invitation.",
    description: "The gold panel that closes the homepage.",
    fields: [
      { key: "ctaEyebrow", label: "Eyebrow" },
      { key: "ctaTitle", label: "Heading", span: 2 },
      { key: "ctaBody", label: "Body copy", type: "textarea", span: 2 },
      { key: "ctaLabel", label: "Button label" },
      { key: "ctaHref", label: "Button link", help: "/contact or /collection" },
    ],
  },
  {
    id: "footer",
    label: "Footer",
    title: "The quiet sign-off.",
    description: "Tagline and the small line at the very bottom.",
    fields: [
      {
        key: "footerTagline",
        label: "Footer tagline",
        type: "textarea",
        span: 2,
      },
      { key: "footerNote", label: "Bottom line", span: 2 },
    ],
  },
  {
    id: "popup",
    label: "Discount popup",
    title: "The welcome offer.",
    description:
      "A one-time popup that appears on the homepage after a short delay. It shows once per browser session. Create the same code under Coupons so checkout accepts it.",
    fields: [
      { key: "popupEnabled", label: "Show the popup", type: "toggle", span: 2 },
      { key: "popupTitle", label: "Heading", span: 2 },
      { key: "popupMessage", label: "Message", type: "textarea", span: 2 },
      {
        key: "popupCode",
        label: "Discount code",
        help: "Copied when the customer taps it",
      },
      { key: "popupCtaLabel", label: "Button label" },
      {
        key: "popupDelaySeconds",
        label: "Delay (seconds)",
        type: "number",
        help: "0–60",
      },
    ],
  },
];

function ContentFieldInput({
  field,
  value,
  products,
  onChange,
}: {
  field: ContentField;
  value: string;
  products: Array<{ id: number; name: string; brand: string }>;
  onChange: (value: string) => void;
}) {
  const type = field.type ?? "text";

  if (type === "toggle") {
    const on = value === "yes";
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-black/[0.07] bg-[#faf9f5] px-4 py-3">
        <div>
          <div className="text-sm font-medium">{field.label}</div>
          <div className="mt-0.5 text-xs text-[#8f887d]">
            {on ? "Visible on the homepage" : "Hidden"}
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={field.label}
          onClick={() => onChange(on ? "no" : "yes")}
          className={`flex h-6 w-10 shrink-0 items-center rounded-full p-1 transition-colors ${on ? "bg-[#151515]" : "bg-black/15"}`}
        >
          <span
            className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : ""}`}
          />
        </button>
      </div>
    );
  }

  return (
    <label
      className={`admin-label min-w-0 ${field.span === 2 ? "lg:col-span-2" : ""}`}
    >
      {field.label}
      {type === "textarea" ? (
        <textarea
          rows={3}
          value={value}
          onChange={event => onChange(event.target.value)}
          className="admin-input"
        />
      ) : type === "image" ? (
        <ImagePicker value={value} onChange={onChange} />
      ) : type === "product" ? (
        <select
          value={value}
          onChange={event => onChange(event.target.value)}
          className="admin-input"
        >
          <option value="">First product in the catalogue</option>
          {products.map(product => (
            <option key={product.id} value={String(product.id)}>
              {product.name} · {product.brand}
            </option>
          ))}
        </select>
      ) : type === "number" ? (
        <input
          type="number"
          min={0}
          max={60}
          value={value}
          onChange={event => onChange(event.target.value)}
          className="admin-input"
        />
      ) : (
        <input
          value={value}
          onChange={event => onChange(event.target.value)}
          className="admin-input"
        />
      )}
      {field.help ? (
        <span className="text-xs font-normal normal-case tracking-normal text-[#8f887d]">
          {field.help}
        </span>
      ) : null}
    </label>
  );
}

function WebsiteSection() {
  const utils = trpc.useUtils();
  const data = trpc.admin.settings.get.useQuery();
  const productsQuery = trpc.products.list.useQuery();
  const [tab, setTab] = useState(websiteGroups[0].id);
  const [form, setForm] = useState<SiteContent>({ ...SITE_CONTENT_DEFAULTS });
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (data.data && !dirty) setForm(siteContentFromSettings(data.data));
  }, [data.data, dirty]);

  const save = trpc.admin.settings.saveContent.useMutation({
    onSuccess: async result => {
      setDirty(false);
      toast.success(
        `Homepage published — ${result.saved} fields are live now.`
      );
      await utils.settings.public.invalidate();
      await data.refetch();
    },
    onError: error =>
      toast.error(error.message || "Could not publish the homepage."),
  });

  const setField = (key: SiteContentKey, value: string) => {
    setDirty(true);
    setForm(current => ({ ...current, [key]: value }));
  };

  const activeGroup =
    websiteGroups.find(group => group.id === tab) ?? websiteGroups[0];
  const products = productsQuery.data ?? [];

  return (
    <div className="grid gap-5">
      <div className="sticky top-16 z-20 -mx-4 border-b border-black/[0.06] bg-[#f5f3ee]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`admin-chip ${dirty ? "bg-[#f6e7e2] text-[#b04a37]" : "bg-[#e8efe4] text-[#54724c]"}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${dirty ? "bg-[#b04a37]" : "bg-[#54724c]"}`}
              />
              {dirty ? "Unsaved changes" : "Published"}
            </span>
            <span className="hidden truncate text-xs text-[#8f887d] lg:block">
              {activeGroup.title}
            </span>
          </div>
          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              aria-label="Preview the live storefront"
              className="admin-btn admin-btn-outline px-3"
            >
              <Eye size={13} />{" "}
              <span className="hidden sm:inline">Preview</span>
            </a>
            <button
              onClick={() => {
                setForm({ ...SITE_CONTENT_DEFAULTS });
                setDirty(true);
              }}
              disabled={save.isPending}
              aria-label="Reset content to the defaults"
              className="admin-btn admin-btn-outline px-3 disabled:opacity-50"
            >
              <RotateCcw size={13} />{" "}
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              onClick={() => save.mutate({ content: form })}
              disabled={save.isPending || !dirty}
              className="admin-btn admin-btn-primary px-4 disabled:opacity-50"
            >
              {save.isPending ? "Publishing..." : "Publish"}
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5 scroll-hide">
          {websiteGroups.map(group => (
            <button
              key={group.id}
              onClick={() => setTab(group.id)}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                tab === group.id
                  ? "bg-[#151515] text-[#f7f3ea]"
                  : "text-[#6f6a61] hover:bg-black/[0.05] hover:text-[#151515]"
              }`}
            >
              {group.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "hero" && (
        <div className="overflow-hidden rounded-xl bg-[#1a1a18] p-5 text-[#f5f0e6] md:p-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[.18em] text-white/40">
              Live preview / hero
            </span>
            <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] uppercase tracking-[.12em] text-white/40">
              {productsQuery.isLoading
                ? "Loading"
                : `${products.length} products`}
            </span>
          </div>
          <div className="mt-4 max-w-xl">
            <div className="eyebrow text-[#c7a970]">
              {form.heroEyebrow || "Eyebrow"}
            </div>
            <div className="display mt-2 text-2xl leading-tight sm:text-3xl md:text-4xl">
              {form.heroTitle || "Your headline"}
              {form.heroTitleAccent ? (
                <>
                  {" "}
                  <em className="text-[#c7a970]">{form.heroTitleAccent}</em>
                </>
              ) : null}
            </div>
            {form.heroSubtitle ? (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/55">
                {form.heroSubtitle}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#c7a970] px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#151515]">
                {form.heroPrimaryLabel || "Primary"}
              </span>
              {form.heroSecondaryLabel ? (
                <span className="rounded-full border border-white/25 px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-white/80">
                  {form.heroSecondaryLabel}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {tab === "popup" && (
        <div className="rounded-xl border border-[#a4824e]/25 bg-[#f6f0e4] p-4 sm:p-5">
          <div className="admin-eyebrow mb-2">How it behaves</div>
          <p className="text-sm leading-relaxed text-[#625d55]">
            When enabled, the popup opens once per browser session after{" "}
            {Math.min(60, Math.max(0, Number(form.popupDelaySeconds) || 0))}{" "}
            seconds and stops shoppers to share the code. Closing it or clicking
            the button counts as dismissed until the tab is closed.
          </p>
        </div>
      )}

      <section className="admin-card p-4 sm:p-5">
        <div className="mb-5">
          <div className="admin-eyebrow">{activeGroup.label}</div>
          <h2 className="mt-1 font-serif text-xl tracking-[-.02em]">
            {activeGroup.title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#7a746a]">
            {activeGroup.description}
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {activeGroup.fields.map(field => (
            <ContentFieldInput
              key={field.key}
              field={field}
              value={form[field.key]}
              products={products}
              onChange={value => setField(field.key, value)}
            />
          ))}
        </div>
      </section>

      <p className="text-xs leading-relaxed text-[#8f887d]">
        Announcement strip, merchant number, support details and the
        free-delivery threshold live under{" "}
        <span className="font-semibold">Settings</span>. Every save is published
        to the live homepage immediately.
      </p>
    </div>
  );
}

function AdminDashboard() {
  const [location, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [range, setRange] = useState("Last 30 days");
  const [exportFrom, setExportFrom] = useState("");
  const [exportTo, setExportTo] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [ordersLimit, setOrdersLimit] = useState(100);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [showAlerts, setShowAlerts] = useState(false);
  const hour = new Date().getHours();
  const dayGreeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    brand: "",
    family: "",
    notes: "",
    price: 0,
    image: "",
    badge: "",
    tone: "#d7c1a0",
    stock: 0,
    status: "In stock" as "In stock" | "Low stock" | "Out of stock",
    audience: "Unisex",
    vibe: "",
    type: "",
    premiumName: "",
    premiumPrice: 0,
    premiumStock: 0,
    sizeRows: [{ size: "", price: 0, stock: 0 }] as SizeRow[],
  });
  const [newProduct, setNewProduct] = useState({
    name: "",
    brand: "",
    family: "",
    notes: "",
    price: 0,
    sizes: "[]",
    image: "",
    badge: "",
    tone: "#d7c1a0",
    audience: "Unisex",
    vibe: "",
    type: "",
    premiumName: "",
    premiumPrice: 0,
    premiumStock: 0,
  });
  const [sizeRows, setSizeRows] = useState<SizeRow[]>([
    { size: "", price: 0, stock: 0 },
  ]);
  const auth = trpc.admin.me.useQuery(undefined, {
    refetchOnMount: "always",
    staleTime: 0,
  });
  const utils = trpc.useUtils();
  const logout = trpc.admin.logout.useMutation({
    onSuccess: async () => {
      await utils.admin.me.invalidate();
      setLocation("/admin/login");
    },
  });
  useEffect(() => {
    if (!auth.isLoading && auth.data && !auth.data.authenticated) {
      setLocation("/admin/login");
    }
  }, [auth.isLoading, auth.data, setLocation]);
  const {
    data: products = [],
    refetch,
    isLoading: productsLoading,
    isError: productsError,
  } = trpc.products.list.useQuery(undefined, {
    enabled: auth.data?.authenticated,
  });

  const invalidateAll = async () => {
    await utils.products.list.invalidate();
    await refetch();
  };

  const addProduct = trpc.products.create.useMutation({
    onSuccess: async () => {
      toast.success("Product added — live on user pages too.");
      setIsAdding(false);
      setNewProduct({
        name: "",
        brand: "",
        family: "",
        notes: "",
        price: 0,
        sizes: "[]",
        image: "",
        badge: "",
        tone: "#d7c1a0",
        audience: "Unisex",
        vibe: "",
        type: "",
        premiumName: "",
        premiumPrice: 0,
        premiumStock: 0,
      });
      setSizeRows([{ size: "", price: 0, stock: 0 }]);
      await invalidateAll();
    },
    onError: error => toast.error(error.message || "Could not add product."),
  });

  const updateProduct = trpc.products.update.useMutation({
    onSuccess: async () => {
      toast.success("Product updated — live on user pages too.");
      setEditingId(null);
      await invalidateAll();
    },
    onError: error => toast.error(error.message || "Could not update product."),
  });

  const deleteProduct = trpc.products.delete.useMutation({
    onSuccess: async () => {
      toast.success("Product deleted — removed from user pages too.");
      await invalidateAll();
    },
    onError: error => toast.error(error.message || "Could not delete product."),
  });

  const startEdit = (row: (typeof products)[number]) => {
    setEditingId(row.id);
    const sizes = parseSizes(row.sizes);
    const prices = parseSizePrices(row.sizePrices);
    const stocks = parseSizePrices(row.sizeStocks);
    const rows: SizeRow[] = sizes.map(size => ({
      size,
      price: prices[size] ?? row.price,
      stock: stocks[size] ?? 0,
    }));
    setEditForm({
      name: row.name,
      brand: row.brand,
      family: row.family,
      notes: row.notes,
      price: row.price,
      image: row.image,
      badge: row.badge ?? "",
      tone: row.tone,
      stock: row.stock ?? 0,
      status:
        (row.status as "In stock" | "Low stock" | "Out of stock") ?? "In stock",
      audience: (row.audience as "Men" | "Women" | "Unisex") ?? "Unisex",
      vibe: row.vibe ?? "",
      type: row.type ?? "",
      premiumName: row.premiumName ?? "",
      premiumPrice: row.premiumPrice ?? 0,
      premiumStock: row.premiumStock ?? 0,
      sizeRows: rows.length > 0 ? rows : [{ size: "", price: 0, stock: 0 }],
    });
  };

  const saveNewProduct = () => {
    const name = newProduct.name.trim();
    const brand = newProduct.brand.trim();
    if (!name) {
      toast.error("Product name is required.");
      return;
    }
    if (!brand) {
      toast.error("Brand is required.");
      return;
    }
    if (!sizeRows.some(row => row.size.trim() && row.price > 0)) {
      toast.error(
        "Add at least one size with a price before saving this product."
      );
      return;
    }
    const payload = buildSizePayload(sizeRows);
    addProduct.mutate({
      name,
      brand,
      family: newProduct.family.trim(),
      notes: newProduct.notes.trim(),
      image: newProduct.image.trim(),
      badge: newProduct.badge.trim() || undefined,
      tone: newProduct.tone,
      price: payload.price,
      sizes: payload.sizes,
      sizePrices: payload.sizePrices,
      sizeStocks: payload.sizeStocks,
      stock: payload.stock,
      audience: newProduct.audience as "Men" | "Women" | "Unisex",
      vibe: newProduct.vibe.trim() || undefined,
      type: newProduct.type.trim() || undefined,
      premiumName: newProduct.premiumName.trim() || undefined,
      premiumPrice:
        newProduct.premiumPrice > 0
          ? Math.floor(newProduct.premiumPrice)
          : undefined,
      premiumStock: Math.max(0, Math.floor(newProduct.premiumStock) || 0),
    });
  };

  const saveEdit = (id: number) => {
    const name = editForm.name.trim();
    const brand = editForm.brand.trim();
    if (!name) {
      toast.error("Product name is required.");
      return;
    }
    if (!brand) {
      toast.error("Brand is required.");
      return;
    }
    if (!editForm.sizeRows.some(row => row.size.trim() && row.price > 0)) {
      toast.error(
        "Add at least one size with a price before saving this product."
      );
      return;
    }
    const payload = buildSizePayload(editForm.sizeRows);
    updateProduct.mutate({
      id,
      name,
      brand,
      family: editForm.family,
      notes: editForm.notes,
      image: editForm.image,
      badge: editForm.badge || null,
      tone: editForm.tone,
      stock: payload.stock,
      status: editForm.status,
      price: payload.price,
      sizes: payload.sizes,
      sizePrices: payload.sizePrices,
      sizeStocks: payload.sizeStocks,
      audience: editForm.audience as "Men" | "Women" | "Unisex",
      vibe: editForm.vibe.trim() || null,
      type: editForm.type.trim() || null,
      premiumName: editForm.premiumName.trim() || null,
      premiumPrice:
        editForm.premiumPrice > 0 ? Math.floor(editForm.premiumPrice) : null,
      premiumStock: Math.max(0, Math.floor(editForm.premiumStock) || 0),
    });
  };

  const filteredProducts = products.filter(row =>
    (row.name + " " + row.brand).toLowerCase().includes(query.toLowerCase())
  );
  const [customerSearch, setCustomerSearch] = useState("");
  const customersQuery = trpc.customers.list.useQuery(undefined, {
    enabled: auth.data?.authenticated,
  });
  const filteredCustomers = (customersQuery.data ?? []).filter(row =>
    `${row.name} ${row.email} ${row.phone ?? ""}`
      .toLowerCase()
      .includes(customerSearch.toLowerCase())
  );
  const ordersQuery = trpc.admin.orders.useQuery(
    { limit: ordersLimit, offset: 0 },
    {
      enabled: auth.data?.authenticated,
    }
  );
  const contactsQuery = trpc.admin.contacts.list.useQuery(undefined, {
    enabled: auth.data?.authenticated,
  });
  const analyticsQuery = trpc.admin.analytics.useQuery(undefined, {
    enabled: auth.data?.authenticated,
  });
  const updateContactStatus = trpc.admin.contacts.updateStatus.useMutation({
    onSuccess: () => contactsQuery.refetch(),
    onError: () => toast.error("Could not update the message status."),
  });
  const liveOrders = ordersQuery.data ?? [];
  const updateOrderStatus = trpc.admin.updateOrderStatus.useMutation({
    onSuccess: async () => {
      toast.success("Order status updated.");
      setUpdatingOrderId(null);
      await ordersQuery.refetch();
    },
    onError: () => {
      toast.error("Could not update the order status.");
      setUpdatingOrderId(null);
    },
  });
  const verifyPayment = trpc.admin.verifyPayment.useMutation({
    onSuccess: async data => {
      toast.success(
        data.status === "Cancelled"
          ? "Advance payment rejected — order cancelled and stock released."
          : "Advance payment confirmed — order is now confirmed."
      );
      setUpdatingOrderId(null);
      await ordersQuery.refetch();
    },
    onError: error => {
      toast.error(error.message || "Could not verify the advance payment.");
      setUpdatingOrderId(null);
    },
  });
  const filteredOrders = liveOrders.filter(order => {
    const t = new Date(order.createdAt).getTime();
    if (exportFrom && t < new Date(`${exportFrom}T00:00:00`).getTime())
      return false;
    if (exportTo && t > new Date(`${exportTo}T23:59:59`).getTime())
      return false;
    const q = orderSearch.trim().toLowerCase();
    if (q) {
      const hay =
        `#ukiz-${order.id} ${order.id} ${order.customerName} ${order.customerEmail} ${order.phone ?? ""} ${order.trxId ?? ""} ${order.status}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const downloadFile = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };
  const exportOrders = (format: "excel" | "json") => {
    if (filteredOrders.length === 0) {
      toast.error("No orders in this date range.");
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === "json") {
      downloadFile(
        `ukiz-orders-${stamp}.json`,
        JSON.stringify(filteredOrders, null, 2),
        "application/json"
      );
    } else {
      const esc = (value: unknown) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;
      const head = [
        "Order",
        "Date",
        "Customer",
        "Email",
        "Phone",
        "Address",
        "Zone",
        "Payment",
        "TrxID",
        "Sender",
        "Subtotal",
        "Delivery",
        "Total",
        "Paid",
        "Due",
        "Status",
        "Items",
      ];
      const lines = filteredOrders.map(order =>
        [
          `#UKIZ-${order.id}`,
          new Date(order.createdAt).toLocaleString("en-GB"),
          order.customerName,
          order.customerEmail,
          order.phone ?? "",
          `${order.name} - ${order.address ?? ""}`,
          (DELIVERY_ZONE_LABELS as Record<string, string>)[order.zone ?? ""] ??
            order.zone ??
            "",
          order.paymentMethod === "online" ? "bKash/Nagad" : "COD",
          order.trxId ?? "",
          order.senderNumber ?? "",
          order.subtotal,
          order.delivery,
          order.total,
          order.paidAmount ?? 0,
          Math.max(0, order.total - (order.paidAmount ?? 0)),
          order.status,
          order.items
            .map(
              item =>
                `${item.name} ${item.size} x${item.quantity}${item.premium ? ` +${item.premium}` : ""}`
            )
            .join("; "),
        ]
          .map(esc)
          .join(",")
      );
      downloadFile(
        `ukiz-orders-${stamp}.csv`,
        "\uFEFF" + head.map(esc).join(",") + "\n" + lines.join("\n"),
        "text/csv;charset=utf-8"
      );
    }
    toast.success(
      `Exported ${filteredOrders.length} order${filteredOrders.length === 1 ? "" : "s"}.`
    );
  };
  const rangeDays =
    range === "Last 7 days"
      ? 7
      : range === "This month"
        ? new Date().getDate()
        : 30;
  const rangeStart = new Date();
  rangeStart.setHours(0, 0, 0, 0);
  if (range === "This month") {
    rangeStart.setDate(1);
  } else {
    rangeStart.setDate(rangeStart.getDate() - (rangeDays - 1));
  }
  const buckets: { key: string; label: string; total: number }[] = [];
  for (let i = 0; i < rangeDays; i++) {
    const d = new Date(rangeStart);
    d.setDate(rangeStart.getDate() + i);
    buckets.push({
      key: d.toDateString(),
      label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      total: 0,
    });
  }
  const bucketMap = new Map(buckets.map(b => [b.key, b]));
  liveOrders.forEach(order => {
    const bucket = bucketMap.get(new Date(order.createdAt).toDateString());
    if (bucket) bucket.total += order.total;
  });
  const maxBucket = Math.max(1, ...buckets.map(b => b.total));
  const rangeRevenue = buckets.reduce((sum, b) => sum + b.total, 0);
  const rangeOrders = liveOrders.filter(
    order => new Date(order.createdAt) >= rangeStart
  ).length;
  const lowStock: { id: number; name: string; detail: string; left: string }[] =
    [];
  products.forEach(p => {
    const stocks = parseSizePrices(p.sizeStocks);
    const entries = Object.entries(stocks);
    const totalStock =
      entries.length > 0
        ? entries.reduce((sum, [, q]) => sum + (q ?? 0), 0)
        : (p.stock ?? 0);
    if (totalStock <= 5)
      lowStock.push({
        id: p.id,
        name: p.name,
        detail:
          entries.length > 0
            ? entries.map(([s, q]) => `${s}: ${q}`).join(" · ")
            : `${p.stock ?? 0} pcs`,
        left: `${totalStock} left`,
      });
  });
  // Previous-period comparison for the revenue metric (real % instead of hardcoded).
  const prevStart = new Date(rangeStart);
  prevStart.setDate(rangeStart.getDate() - rangeDays);
  const prevRevenue = liveOrders
    .filter(order => {
      const t = new Date(order.createdAt);
      return t >= prevStart && t < rangeStart;
    })
    .reduce((sum, o) => sum + o.total, 0);
  const revenueChange =
    prevRevenue === 0
      ? rangeRevenue > 0
        ? "+100%"
        : range
      : `${rangeRevenue >= prevRevenue ? "+" : ""}${Math.round(((rangeRevenue - prevRevenue) / prevRevenue) * 100)}% vs prev`;
  const newCustomers = (customersQuery.data ?? []).filter(
    c => new Date(c.createdAt) >= rangeStart
  ).length;
  // Analytics: status breakdown + top products by revenue in range.
  const statusCounts = new Map<string, number>();
  const productRevenue = new Map<
    string,
    { name: string; qty: number; total: number }
  >();
  liveOrders.forEach(order => {
    if (new Date(order.createdAt) < rangeStart) return;
    statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
    order.items.forEach(item => {
      const key = `${item.name} · ${item.size}`;
      const prev = productRevenue.get(key) ?? { name: key, qty: 0, total: 0 };
      prev.qty += item.quantity;
      prev.total += item.price * item.quantity;
      productRevenue.set(key, prev);
    });
  });
  const topProducts = Array.from(productRevenue.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);
  const maxTop = Math.max(1, ...topProducts.map(t => t.total));
  const pendingOrders = liveOrders.filter(o => o.status === "Pending").length;
  const alertCount = lowStock.length + pendingOrders;
  // Restock shortcut: jump to Products and open the edit form for that item.
  const restockProduct = (id: number) => {
    const row = products.find(p => p.id === id);
    if (!row) {
      toast.error("Product not found.");
      return;
    }
    setLocation("/admin/products");
    setMenuOpen(false);
    startEdit(row);
    setShowAlerts(false);
  };
  // Quick stock +1 for inventory (bumps base stock and first size bucket).
  const quickAdjustStock = (id: number, delta: number) => {
    const row = products.find(p => p.id === id);
    if (!row) return;
    const stocks = parseSizePrices(row.sizeStocks);
    const entries = Object.entries(stocks);
    let sizeStocks: string | undefined;
    if (entries.length > 0) {
      const [firstSize, firstQty] = entries[0];
      sizeStocks = JSON.stringify({
        ...stocks,
        [firstSize]: Math.max(0, (firstQty ?? 0) + delta),
      });
    }
    updateProduct.mutate({
      id,
      stock: Math.max(0, (row.stock ?? 0) + delta),
      ...(sizeStocks ? { sizeStocks } : {}),
    });
  };
  // Path may carry trailing slash or query string — normalise before matching.
  const cleanPath =
    location.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  const resolvedPath = legacyTabMap[cleanPath] ?? cleanPath;
  const current =
    menu.find(item => item.path === resolvedPath) ??
    menu.find(item => item.path === "/admin")!;
  const goTab = (path: string) => {
    setLocation(path);
    setMenuOpen(false);
    setShowAlerts(false);
  };
  // ---- Command palette: tabs + quick actions + products, all searchable ----
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteIndex, setPaletteIndex] = useState(0);
  const resetPalette = () => {
    setPaletteQuery("");
    setPaletteOpen(false);
    setPaletteIndex(0);
  };
  type PaletteItem = {
    kind: "tab" | "action" | "product";
    label: string;
    hint: string;
    Icon: typeof Search;
    run: () => void;
  };
  const tabKeywords: Record<string, string> = {
    "/admin": "overview dashboard home revenue sales stats",
    "/admin/products":
      "products catalogue items stock price add edit inventory",
    "/admin/orders":
      "orders delivery shipping status pending queue export invoice",
    "/admin/customers": "customers users accounts people buyers",
    "/admin/website":
      "website homepage content hero sections popup discount announcement footer copy design",
    "/admin/coupons": "coupons discounts promo voucher offer",
    "/admin/settings":
      "settings config announcement bkash nagad merchant support email delivery threshold database",
  };
  const paletteQ = paletteQuery.trim().toLowerCase();
  const tabItems: PaletteItem[] = menu
    .filter(
      item =>
        paletteQ === "" ||
        `${item.label} ${tabKeywords[item.path] ?? ""}`
          .toLowerCase()
          .includes(paletteQ)
    )
    .map(item => ({
      kind: "tab" as const,
      label: item.label,
      hint: `Go to ${item.label}`,
      Icon: item.icon as typeof Search,
      run: () => {
        goTab(item.path);
        resetPalette();
      },
    }));
  const actionItems: PaletteItem[] = (
    [
      {
        label: "Add new product",
        hint: "Products · open the create form",
        Icon: Plus,
        match: "add new product create",
        run: () => {
          goTab("/admin/products");
          setIsAdding(true);
          resetPalette();
        },
      },
      {
        label: "Export orders (Excel)",
        hint: "Orders · download CSV",
        Icon: Download,
        match: "export excel csv download orders report",
        run: () => {
          goTab("/admin/orders");
          resetPalette();
          // Let the tab mount before exporting the current filter.
          setTimeout(() => exportOrders("excel"), 150);
        },
      },
      {
        label: "Review pending orders",
        hint: `Orders · ${pendingOrders} waiting`,
        Icon: ClipboardList,
        match: "pending review queue orders waiting",
        run: () => {
          goTab("/admin/orders");
          resetPalette();
        },
      },
    ] as const
  )
    .filter(
      a =>
        paletteQ === "" ||
        `${a.label} ${a.match}`.toLowerCase().includes(paletteQ)
    )
    .map(a => ({ kind: "action" as const, ...a }));
  const productItems: PaletteItem[] = products
    .filter(
      p =>
        paletteQ !== "" &&
        `${p.name} ${p.brand}`.toLowerCase().includes(paletteQ)
    )
    .slice(0, 5)
    .map(p => ({
      kind: "product" as const,
      label: p.name,
      hint: `${p.brand} · edit product`,
      Icon: Package,
      run: () => {
        setQuery(p.name);
        setLocation("/admin/products");
        setMenuOpen(false);
        startEdit(p);
        resetPalette();
      },
    }));
  const paletteGroups = [
    { title: "Go to", items: tabItems },
    { title: "Actions", items: actionItems },
    { title: "Products", items: productItems },
  ].filter(g => g.items.length > 0);
  const paletteItems = paletteGroups.flatMap(g => g.items);
  const runPaletteItem = (item: PaletteItem) => item.run();
  if (auth.isLoading)
    return (
      <div className="admin-shell grid min-h-screen place-items-center text-sm text-[#7a746a]">
        Loading control room...
      </div>
    );
  if (!auth.data?.authenticated) {
    return null;
  }

  return (
    <div className="admin-shell min-h-screen text-[#151515]">
      {menuOpen && (
        <button
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden"
        />
      )}
      <div className="md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]">
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-black/[0.07] bg-[#fbfaf6] transition-transform duration-200 md:sticky md:top-0 md:h-screen md:w-auto md:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-black/[0.06] px-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/ukiz-bd-logo.png"
                alt="UKIZ-BD logo"
                className="h-8 w-8 rounded-full border border-black/[0.07] object-cover"
              />
              <div>
                <div className="text-[12px] font-extrabold tracking-[.2em]">
                  UKIZ-BD
                </div>
                <div className="text-[10px] uppercase tracking-[.14em] text-[#a0917a]">
                  Admin console
                </div>
              </div>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="rounded-lg p-2 text-[#8f887d] hover:bg-black/5 md:hidden"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 py-4">
            {(["Commerce", "Content", "System"] as const).map(group => (
              <div key={group} className="mb-4 last:mb-0">
                <div className="px-2.5 pb-1.5 text-[9px] font-bold uppercase tracking-[.18em] text-[#a8a196]">
                  {group}
                </div>
                <div className="grid gap-0.5">
                  {menu
                    .filter(item => item.group === group)
                    .map(({ label, path, icon: Icon }) => {
                      const active = current.path === path;
                      return (
                        <button
                          key={path}
                          onClick={() => goTab(path)}
                          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors ${
                            active
                              ? "bg-[#151515] text-[#f7f3ea]"
                              : "text-[#5f5a51] hover:bg-black/[0.045] hover:text-[#151515]"
                          }`}
                        >
                          <Icon
                            size={16}
                            className={
                              active ? "text-[#d6bb8b]" : "text-[#8f887d]"
                            }
                          />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </nav>

          <div className="shrink-0 border-t border-black/[0.06] p-2.5">
            {showAlerts && (
              <div className="mb-2 max-h-64 overflow-y-auto rounded-lg border border-black/[0.08] bg-white p-2 shadow-sm">
                <div className="px-2 pb-1.5 text-[10px] uppercase tracking-[.12em] text-[#a8a196]">
                  {pendingOrders} pending · {lowStock.length} low stock
                </div>
                {pendingOrders > 0 && (
                  <button
                    onClick={() => goTab("/admin/orders")}
                    className="w-full rounded-md px-2 py-2 text-left text-xs hover:bg-black/[0.04]"
                  >
                    <span className="font-semibold">
                      {pendingOrders} pending order
                      {pendingOrders === 1 ? "" : "s"}
                    </span>
                    <span className="mt-0.5 block text-[#8f887d]">
                      Review the queue →
                    </span>
                  </button>
                )}
                {lowStock.slice(0, 5).map(item => (
                  <button
                    key={item.id}
                    onClick={() => restockProduct(item.id)}
                    className="w-full rounded-md px-2 py-2 text-left text-xs hover:bg-black/[0.04]"
                  >
                    <span className="font-semibold">{item.name}</span>
                    <span className="mt-0.5 block text-[#b04a37]">
                      {item.left} — restock →
                    </span>
                  </button>
                ))}
                {alertCount === 0 && (
                  <div className="px-2 py-3 text-center text-xs text-[#8f887d]">
                    All clear. No pending orders or low stock.
                  </div>
                )}
              </div>
            )}
            <div className="grid gap-0.5">
              <button
                onClick={() => setShowAlerts(v => !v)}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[#5f5a51] hover:bg-black/[0.045]"
              >
                <Bell size={15} className="text-[#8f887d]" /> Notifications
                {alertCount > 0 && (
                  <span className="ml-auto rounded-full bg-[#b04a37] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {alertCount}
                  </span>
                )}
              </button>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-[#5f5a51] hover:bg-black/[0.045]"
              >
                <ExternalLink size={15} className="text-[#8f887d]" /> View
                storefront
              </a>
              <button
                onClick={() => logout.mutate()}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-[#5f5a51] hover:bg-black/[0.045]"
              >
                <LogOut size={15} className="text-[#8f887d]" /> Sign out
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#f5f3ee]/85 backdrop-blur-xl">
            <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  onClick={() => setMenuOpen(true)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-black/[0.07] bg-white text-[#5f5a51] md:hidden"
                  aria-label="Open menu"
                >
                  <Menu size={16} />
                </button>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold">
                    {current.label}
                  </div>
                  <div className="truncate text-[11px] text-[#8f887d]">
                    {new Date().toLocaleDateString("en-GB", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <div className="relative hidden md:block">
                  <div className="flex items-center gap-2 rounded-lg border border-black/[0.09] bg-white px-3 py-2">
                    <Search size={14} className="shrink-0 text-[#a8a196]" />
                    <input
                      value={paletteQuery}
                      onChange={e => {
                        setPaletteQuery(e.target.value);
                        setPaletteOpen(true);
                        setPaletteIndex(0);
                      }}
                      onFocus={() => setPaletteOpen(true)}
                      onKeyDown={e => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setPaletteIndex(i =>
                            paletteItems.length === 0
                              ? 0
                              : (i + 1) % paletteItems.length
                          );
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setPaletteIndex(i =>
                            paletteItems.length === 0
                              ? 0
                              : (i - 1 + paletteItems.length) %
                                paletteItems.length
                          );
                        } else if (e.key === "Enter") {
                          const item = paletteItems[paletteIndex];
                          if (item) runPaletteItem(item);
                          else if (paletteQuery.trim()) {
                            setQuery(paletteQuery.trim());
                            goTab("/admin/products");
                            resetPalette();
                          }
                        } else if (e.key === "Escape") {
                          resetPalette();
                        }
                      }}
                      placeholder="Search tabs, actions, products..."
                      className="w-36 bg-transparent text-xs outline-none placeholder:text-[#a8a196] xl:w-52"
                    />
                  </div>
                  {paletteOpen && paletteQuery.trim() !== "" && (
                    <>
                      <button
                        aria-label="Close search"
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={resetPalette}
                      />
                      <div className="absolute right-0 z-50 mt-2 max-h-96 w-80 overflow-y-auto rounded-xl border border-black/[0.08] bg-white p-1.5 shadow-xl">
                        {paletteItems.length === 0 ? (
                          <div className="px-3 py-6 text-center">
                            <p className="text-xs font-semibold">
                              No match for "{paletteQuery.trim()}".
                            </p>
                            <button
                              onClick={() => {
                                setQuery(paletteQuery.trim());
                                goTab("/admin/products");
                                resetPalette();
                              }}
                              className="admin-btn admin-btn-outline mt-3"
                            >
                              Search in products
                            </button>
                          </div>
                        ) : (
                          <>
                            {paletteGroups.map(group => (
                              <div key={group.title}>
                                <div className="px-3 pb-1 pt-2 text-[9px] font-bold uppercase tracking-[.13em] text-[#a8a196]">
                                  {group.title}
                                </div>
                                {group.items.map(item => {
                                  const flat = paletteItems.indexOf(item);
                                  return (
                                    <button
                                      key={`${item.kind}-${item.label}`}
                                      onMouseEnter={() => setPaletteIndex(flat)}
                                      onClick={() => runPaletteItem(item)}
                                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                                        flat === paletteIndex
                                          ? "bg-[#151515] text-[#f7f3ea]"
                                          : "hover:bg-black/5"
                                      }`}
                                    >
                                      <item.Icon
                                        size={15}
                                        className={
                                          flat === paletteIndex
                                            ? "text-[#d6bb8b]"
                                            : "text-[#a4824e]"
                                        }
                                      />
                                      <span className="min-w-0 flex-1">
                                        <span className="block truncate font-semibold">
                                          {item.label}
                                        </span>
                                        <span
                                          className={`block truncate text-[11px] ${
                                            flat === paletteIndex
                                              ? "text-white/50"
                                              : "text-[#8f887d]"
                                          }`}
                                        >
                                          {item.hint}
                                        </span>
                                      </span>
                                      {flat === paletteIndex && (
                                        <ChevronRight
                                          size={14}
                                          className="shrink-0"
                                        />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            ))}
                            <div className="border-t border-black/[0.06] px-3 py-2 text-[10px] text-[#a8a196]">
                              ↑↓ navigate · Enter open · Esc close
                            </div>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
                <div
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#e9e1d2] text-[11px] font-bold text-[#7a6338]"
                  title="Admin"
                >
                  SA
                </div>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1200px] px-4 pb-12 pt-6 sm:px-6 lg:px-8 lg:pt-8">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <div className="admin-eyebrow">
                  {current.label} · {dayGreeting}
                </div>
                <h1 className="admin-title mt-1.5 break-words">
                  {current.title}
                </h1>
                <p className="admin-subtitle mt-1.5 max-w-2xl leading-relaxed">
                  {current.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {current.path === "/admin/products" && !isAdding && (
                  <button
                    onClick={() => setIsAdding(true)}
                    className="admin-btn admin-btn-primary"
                  >
                    <Plus size={14} /> Add product
                  </button>
                )}
                {current.path === "/admin" && (
                  <select
                    value={range}
                    onChange={event => setRange(event.target.value)}
                    className="admin-input w-auto py-2 text-xs font-semibold"
                  >
                    <option>Last 30 days</option>
                    <option>This month</option>
                    <option>Last 7 days</option>
                  </select>
                )}
                {current.path !== "/admin/website" && (
                  <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="admin-btn admin-btn-outline"
                  >
                    <ExternalLink size={13} /> View site
                  </a>
                )}
              </div>
            </div>
            {current.path === "/admin" ? (
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <Metric
                    label="Total revenue"
                    value={`৳${rangeRevenue.toLocaleString("en-BD")}`}
                    change={revenueChange}
                    icon={CircleDollarSign}
                  />
                  <Metric
                    label="Orders"
                    value={rangeOrders.toString()}
                    change={`${liveOrders.length} total`}
                    icon={ClipboardList}
                  />
                  <Metric
                    label="Customers"
                    value={(customersQuery.data ?? []).length.toString()}
                    change={
                      newCustomers > 0 ? `+${newCustomers} in range` : "Total"
                    }
                    icon={Users}
                  />
                  <Metric
                    label="Products live"
                    value={products.length.toString()}
                    change={
                      lowStock.length > 0
                        ? `${lowStock.length} low stock`
                        : "Stock OK"
                    }
                    icon={Package}
                  />
                </div>

                <section className="admin-card grid grid-cols-1 divide-y divide-black/[0.06] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="px-4 py-3.5 sm:px-5">
                    <div className="text-[10px] font-bold uppercase tracking-[.1em] text-[#8f887d]">
                      Page views
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      {analyticsQuery.data?.byEvent.page_view ?? 0}
                    </div>
                    <div className="text-[11px] text-[#a8a196]">
                      {analyticsQuery.data?.uniqueSessions ?? 0} sessions
                    </div>
                  </div>
                  <div className="px-4 py-3.5 sm:px-5">
                    <div className="text-[10px] font-bold uppercase tracking-[.1em] text-[#8f887d]">
                      Checkout starts
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      {analyticsQuery.data?.byEvent.checkout_started ?? 0}
                    </div>
                    <div className="text-[11px] text-[#a8a196]">
                      First-party events
                    </div>
                  </div>
                  <div className="px-4 py-3.5 sm:px-5">
                    <div className="text-[10px] font-bold uppercase tracking-[.1em] text-[#8f887d]">
                      Client errors
                    </div>
                    <div className="mt-1 text-lg font-semibold">
                      {analyticsQuery.data?.byEvent.client_error ?? 0}
                    </div>
                    <div className="text-[11px] text-[#a8a196]">
                      Needs review
                    </div>
                  </div>
                </section>

                <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
                  <section className="admin-card p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-semibold">Revenue</h2>
                        <p className="mt-0.5 text-[11px] text-[#8f887d]">
                          {range}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-semibold tracking-[-.02em] sm:text-2xl">
                          ৳{rangeRevenue.toLocaleString("en-BD")}
                        </div>
                        <div className="text-[11px] text-[#8f887d]">
                          {rangeOrders} orders
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 flex h-40 items-end gap-1 sm:gap-1.5">
                      {buckets.map((bucket, index) => (
                        <div
                          key={index}
                          title={`${bucket.label} · ৳${bucket.total.toLocaleString("en-BD")}`}
                          className={`min-w-0 flex-1 rounded-t-sm transition-colors ${
                            bucket.total === 0
                              ? "bg-black/[0.05]"
                              : "bg-[#d8bf92] hover:bg-[#a4824e]"
                          }`}
                          style={{
                            height:
                              bucket.total === 0
                                ? "2px"
                                : `${Math.max(6, Math.round((bucket.total / maxBucket) * 100))}%`,
                          }}
                        />
                      ))}
                    </div>
                    <div className="mt-3 flex justify-between text-[10px] uppercase tracking-[.08em] text-[#a8a196]">
                      <span>{buckets[0]?.label ?? ""}</span>
                      <span>
                        {buckets[Math.floor(buckets.length / 2)]?.label ?? ""}
                      </span>
                      <span>{buckets[buckets.length - 1]?.label ?? ""}</span>
                    </div>
                  </section>

                  <section className="admin-card p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-sm font-semibold">Low stock</h2>
                      <span className="admin-chip bg-[#f6e7e2] text-[#b04a37]">
                        {lowStock.length}
                      </span>
                    </div>
                    <div className="mt-3 divide-y divide-black/[0.06]">
                      {lowStock.length === 0 && (
                        <div className="py-8 text-center text-xs text-[#8f887d]">
                          Stock levels look healthy.
                        </div>
                      )}
                      {lowStock.map(item => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">
                              {item.name}
                            </div>
                            <div className="mt-0.5 truncate text-[11px] text-[#8f887d]">
                              {item.detail}
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="text-[11px] font-semibold text-[#b04a37]">
                              {item.left}
                            </span>
                            <button
                              onClick={() => restockProduct(item.id)}
                              className="mt-0.5 block text-[11px] font-semibold text-[#8a6f45] hover:text-[#151515]"
                            >
                              Restock →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <section className="admin-card overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3.5 sm:px-5">
                    <h2 className="text-sm font-semibold">Latest orders</h2>
                    <button
                      onClick={() => goTab("/admin/orders")}
                      className="text-[11px] font-semibold text-[#8a6f45] hover:text-[#151515]"
                    >
                      View all orders →
                    </button>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table min-w-[320px] lg:min-w-[640px]">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Customer</th>
                          <th className="hidden lg:table-cell">Items</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {liveOrders.slice(0, 6).map(order => (
                          <tr key={order.id}>
                            <td>
                              <div className="font-semibold">
                                #UKIZ-{order.id}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[#8f887d]">
                                {new Date(order.createdAt).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </div>
                            </td>
                            <td>
                              <div>{order.customerName}</div>
                              <div className="mt-0.5 text-[11px] text-[#8f887d]">
                                {order.customerEmail}
                              </div>
                            </td>
                            <td className="hidden max-w-[220px] truncate text-[#777269] lg:table-cell">
                              {order.items
                                .map(
                                  item =>
                                    `${item.name} · ${item.size} ×${item.quantity}${item.premium ? ` +${item.premium}` : ""}`
                                )
                                .join(", ")}
                            </td>
                            <td>৳{order.total.toLocaleString("en-BD")}</td>
                            <td>
                              <OrderStatusPill status={order.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!ordersQuery.isLoading && liveOrders.length === 0 && (
                    <div className="border-t border-black/[0.06] py-10 text-center text-sm text-[#8f887d]">
                      No orders yet.
                    </div>
                  )}
                </section>

                <div className="grid gap-4 xl:grid-cols-2">
                  <section className="admin-card p-4 sm:p-5">
                    <h2 className="text-sm font-semibold">Orders by status</h2>
                    <div className="mt-4 grid gap-3">
                      {statusOptions.map(s => {
                        const n = statusCounts.get(s) ?? 0;
                        const pct =
                          rangeOrders === 0
                            ? 0
                            : Math.round((n / rangeOrders) * 100);
                        return (
                          <div key={s}>
                            <div className="flex justify-between text-xs">
                              <span className="font-medium">{s}</span>
                              <span className="text-[#8f887d]">
                                {n} · {pct}%
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/[0.07]">
                              <div
                                className="h-full rounded-full bg-[#a4824e]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="admin-card p-4 sm:p-5">
                    <h2 className="text-sm font-semibold">Top products</h2>
                    <div className="mt-4 grid gap-3">
                      {topProducts.length === 0 && (
                        <div className="py-8 text-center text-sm text-[#8f887d]">
                          No sales in this range yet.
                        </div>
                      )}
                      {topProducts.map(t => (
                        <div key={t.name}>
                          <div className="flex justify-between gap-3 text-xs">
                            <span className="truncate font-medium">
                              {t.name}
                            </span>
                            <span className="whitespace-nowrap text-[#8f887d]">
                              ×{t.qty} · ৳{t.total.toLocaleString("en-BD")}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/[0.07]">
                            <div
                              className="h-full rounded-full bg-[#54724c]"
                              style={{
                                width: `${Math.max(4, Math.round((t.total / maxTop) * 100))}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            ) : current.path === "/admin/website" ? (
              <WebsiteSection />
            ) : (
              <section className="grid gap-5">
                {isAdding && current.path === "/admin/products" ? (
                  <div className="admin-card relative p-5 md:p-7">
                    <button
                      onClick={() => setIsAdding(false)}
                      className="admin-btn admin-btn-ghost absolute right-3 top-3 px-2"
                      aria-label="Close form"
                    >
                      <X size={16} />
                    </button>
                    <div>
                      <h3 className="pr-10 text-lg font-semibold">
                        Add product
                      </h3>
                      <p className="mt-1 max-w-md text-sm text-[#7a746a]">
                        New items appear on the storefront right after saving.
                      </p>
                    </div>
                    <div className="mt-7 text-[11px] font-bold uppercase tracking-[.14em] text-[#8f887d]">
                      Basic information
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <label className="admin-label">
                        Name{" "}
                        <input
                          className="admin-input"
                          autoComplete="off"
                          name="new-product-name"
                          placeholder="e.g. Santal 04"
                          required
                          value={newProduct.name}
                          onChange={e =>
                            setNewProduct({
                              ...newProduct,
                              name: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-label">
                        Brand{" "}
                        <input
                          className="admin-input"
                          autoComplete="off"
                          name="new-product-brand"
                          placeholder="e.g. Maison Néroli"
                          required
                          value={newProduct.brand}
                          onChange={e =>
                            setNewProduct({
                              ...newProduct,
                              brand: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-label">
                        Family{" "}
                        <input
                          className="admin-input"
                          placeholder="e.g. Woody / Amber"
                          value={newProduct.family}
                          onChange={e =>
                            setNewProduct({
                              ...newProduct,
                              family: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-label">
                        Notes{" "}
                        <input
                          className="admin-input"
                          value={newProduct.notes}
                          onChange={e =>
                            setNewProduct({
                              ...newProduct,
                              notes: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-label">
                        For{" "}
                        <select
                          className="admin-input"
                          value={newProduct.audience}
                          onChange={e =>
                            setNewProduct({
                              ...newProduct,
                              audience: e.target.value,
                            })
                          }
                        >
                          <option>Unisex</option>
                          <option>Men</option>
                          <option>Women</option>
                        </select>
                      </label>
                      <label className="admin-label">
                        Vibe{" "}
                        <input
                          className="admin-input"
                          autoComplete="off"
                          placeholder="e.g. Fresh, Warm, Bold"
                          value={newProduct.vibe}
                          onChange={e =>
                            setNewProduct({
                              ...newProduct,
                              vibe: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="admin-label">
                        Type{" "}
                        <input
                          className="admin-input"
                          autoComplete="off"
                          placeholder="e.g. EDP, EDT, Parfum"
                          value={newProduct.type}
                          onChange={e =>
                            setNewProduct({
                              ...newProduct,
                              type: e.target.value,
                            })
                          }
                        />
                      </label>
                    </div>
                    <div className="mt-7 flex items-center justify-between">
                      <div className="text-[11px] font-bold uppercase tracking-[.14em] text-[#8f887d]">
                        Sizes & pricing
                      </div>
                      <div className="text-xs text-[#a8a196]">(price in ৳)</div>
                    </div>
                    <div className="mt-3 rounded-xl border border-black/[0.06] bg-[#faf9f5] p-3 sm:p-4">
                      <div className="grid gap-2">
                        {sizeRows.map((row, index) => (
                          <div
                            key={index}
                            className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,.8fr)_auto]"
                          >
                            <input
                              className="admin-input col-span-2 sm:col-span-1"
                              autoComplete="off"
                              placeholder="Size (e.g. 10ml)"
                              value={row.size}
                              onChange={e =>
                                setSizeRows(
                                  sizeRows.map((r, i) =>
                                    i === index
                                      ? { ...r, size: e.target.value }
                                      : r
                                  )
                                )
                              }
                            />
                            <input
                              type="number"
                              min={0}
                              className="admin-input"
                              placeholder="Price"
                              value={row.price}
                              onChange={e =>
                                setSizeRows(
                                  sizeRows.map((r, i) =>
                                    i === index
                                      ? {
                                          ...r,
                                          price: parseInt(e.target.value) || 0,
                                        }
                                      : r
                                  )
                                )
                              }
                            />
                            <input
                              type="number"
                              min={0}
                              className="admin-input"
                              placeholder="Stock"
                              value={row.stock}
                              onChange={e =>
                                setSizeRows(
                                  sizeRows.map((r, i) =>
                                    i === index
                                      ? {
                                          ...r,
                                          stock: parseInt(e.target.value) || 0,
                                        }
                                      : r
                                  )
                                )
                              }
                            />
                            {sizeRows.length > 1 && (
                              <button
                                onClick={() =>
                                  setSizeRows(
                                    sizeRows.filter((_, i) => i !== index)
                                  )
                                }
                                className="admin-btn admin-btn-ghost col-span-2 px-2 sm:col-span-1"
                                aria-label="Remove size"
                              >
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() =>
                          setSizeRows([
                            ...sizeRows,
                            { size: "", price: 0, stock: 0 },
                          ])
                        }
                        className="mt-3 text-[11px] font-semibold text-[#8a6f45] hover:text-[#151515]"
                      >
                        + Add size
                      </button>
                    </div>
                    <div className="mt-7 text-[11px] font-bold uppercase tracking-[.14em] text-[#8f887d]">
                      Product media
                    </div>
                    <div className="mt-3">
                      <div className="admin-label mb-2">Image</div>
                      <ImagePicker
                        value={newProduct.image}
                        onChange={url =>
                          setNewProduct({ ...newProduct, image: url })
                        }
                      />
                    </div>
                    <div className="mt-7 text-[11px] font-bold uppercase tracking-[.14em] text-[#8f887d]">
                      Premium bottle{" "}
                      <span className="font-normal normal-case tracking-normal text-[#a8a196]">
                        (optional)
                      </span>
                    </div>
                    <div className="mt-3 rounded-xl border border-black/[0.06] bg-[#faf9f5] p-3 sm:p-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="admin-label">
                          Label{" "}
                          <input
                            className="admin-input"
                            autoComplete="off"
                            placeholder="e.g. Crystal flacon"
                            value={newProduct.premiumName}
                            onChange={e =>
                              setNewProduct({
                                ...newProduct,
                                premiumName: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label className="admin-label">
                          Extra price (৳){" "}
                          <input
                            type="number"
                            min={0}
                            className="admin-input"
                            value={newProduct.premiumPrice}
                            onChange={e =>
                              setNewProduct({
                                ...newProduct,
                                premiumPrice: parseInt(e.target.value) || 0,
                              })
                            }
                          />
                        </label>
                        <label className="admin-label">
                          Stock{" "}
                          <input
                            type="number"
                            min={0}
                            className="admin-input"
                            value={newProduct.premiumStock}
                            onChange={e =>
                              setNewProduct({
                                ...newProduct,
                                premiumStock: parseInt(e.target.value) || 0,
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-2">
                      <button
                        onClick={saveNewProduct}
                        disabled={addProduct.isPending}
                        className="admin-btn admin-btn-primary"
                      >
                        {addProduct.isPending ? "Adding..." : "Save product"}
                      </button>
                      <button
                        onClick={() => setIsAdding(false)}
                        className="admin-btn admin-btn-outline"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : current.path === "/admin/products" ? (
                  <>
                    <div className="relative mb-4 w-full sm:w-80">
                      <Search
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a8a196]"
                      />
                      <input
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                        placeholder="Search products..."
                        className="admin-input pl-9"
                      />
                    </div>
                    <div className="admin-card overflow-x-auto">
                      {productsLoading ? (
                        <div className="py-10 text-center text-sm text-[#8f887d]">
                          Loading products...
                        </div>
                      ) : productsError ? (
                        <div className="py-10 text-center text-sm">
                          <p className="text-red-600">
                            Could not load products.
                          </p>
                          <button
                            onClick={() => refetch()}
                            className="mt-3 admin-btn admin-btn-outline"
                          >
                            Retry
                          </button>
                        </div>
                      ) : (
                        <table className="admin-table min-w-[340px] md:min-w-[500px] lg:min-w-[720px]">
                          <thead>
                            <tr>
                              <th className="py-3">Product</th>
                              <th className="hidden xl:table-cell">Brand</th>
                              <th>Price</th>
                              <th>Stock</th>
                              <th className="hidden lg:table-cell">Status</th>
                              <th className="hidden text-right md:table-cell">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredProducts.map(row => (
                              <Fragment key={row.id}>
                                {editingId === row.id ? (
                                  <tr key={row.id} className="bg-[#faf9f5]">
                                    <td colSpan={6} className="p-4">
                                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                        <label className="admin-label">
                                          Name
                                          <input
                                            className="admin-input"
                                            autoComplete="off"
                                            name="edit-product-name"
                                            value={editForm.name}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                name: e.target.value,
                                              })
                                            }
                                          />
                                        </label>
                                        <label className="admin-label">
                                          Brand
                                          <input
                                            className="admin-input"
                                            autoComplete="off"
                                            name="edit-product-brand"
                                            value={editForm.brand}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                brand: e.target.value,
                                              })
                                            }
                                          />
                                        </label>
                                        <div className="rounded-xl border border-black/[0.07] bg-white p-3 sm:col-span-2 lg:col-span-3">
                                          <div className="mb-3 text-[11px] font-bold uppercase tracking-[.12em] text-[#8f887d]">
                                            Sizes & prices (৳)
                                          </div>
                                          <div className="grid gap-2">
                                            {editForm.sizeRows.map((sr, si) => (
                                              <div
                                                key={si}
                                                className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,.8fr)_auto]"
                                              >
                                                <input
                                                  className="admin-input col-span-2 sm:col-span-1"
                                                  autoComplete="off"
                                                  placeholder="Size (e.g. 10ml)"
                                                  value={sr.size}
                                                  onChange={e =>
                                                    setEditForm({
                                                      ...editForm,
                                                      sizeRows:
                                                        editForm.sizeRows.map(
                                                          (r, i) =>
                                                            i === si
                                                              ? {
                                                                  ...r,
                                                                  size: e.target
                                                                    .value,
                                                                }
                                                              : r
                                                        ),
                                                    })
                                                  }
                                                />
                                                <input
                                                  type="number"
                                                  min={0}
                                                  className="admin-input"
                                                  placeholder="Price"
                                                  value={sr.price}
                                                  onChange={e =>
                                                    setEditForm({
                                                      ...editForm,
                                                      sizeRows:
                                                        editForm.sizeRows.map(
                                                          (r, i) =>
                                                            i === si
                                                              ? {
                                                                  ...r,
                                                                  price:
                                                                    parseInt(
                                                                      e.target
                                                                        .value
                                                                    ) || 0,
                                                                }
                                                              : r
                                                        ),
                                                    })
                                                  }
                                                />
                                                <input
                                                  type="number"
                                                  min={0}
                                                  className="admin-input"
                                                  placeholder="Stock"
                                                  value={sr.stock}
                                                  onChange={e =>
                                                    setEditForm({
                                                      ...editForm,
                                                      sizeRows:
                                                        editForm.sizeRows.map(
                                                          (r, i) =>
                                                            i === si
                                                              ? {
                                                                  ...r,
                                                                  stock:
                                                                    parseInt(
                                                                      e.target
                                                                        .value
                                                                    ) || 0,
                                                                }
                                                              : r
                                                        ),
                                                    })
                                                  }
                                                />
                                                {editForm.sizeRows.length >
                                                  1 && (
                                                  <button
                                                    onClick={() =>
                                                      setEditForm({
                                                        ...editForm,
                                                        sizeRows:
                                                          editForm.sizeRows.filter(
                                                            (_, i) => i !== si
                                                          ),
                                                      })
                                                    }
                                                    className="admin-btn admin-btn-ghost col-span-2 px-2 sm:col-span-1"
                                                    aria-label="Remove size"
                                                  >
                                                    <X size={14} />
                                                  </button>
                                                )}
                                              </div>
                                            ))}
                                          </div>
                                          <button
                                            onClick={() =>
                                              setEditForm({
                                                ...editForm,
                                                sizeRows: [
                                                  ...editForm.sizeRows,
                                                  {
                                                    size: "",
                                                    price: 0,
                                                    stock: 0,
                                                  },
                                                ],
                                              })
                                            }
                                            className="mt-3 text-[11px] font-semibold text-[#8a6f45] hover:text-[#151515]"
                                          >
                                            + Add size
                                          </button>
                                        </div>
                                        <label className="admin-label">
                                          Family
                                          <input
                                            className="admin-input"
                                            value={editForm.family}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                family: e.target.value,
                                              })
                                            }
                                          />
                                        </label>
                                        <label className="admin-label">
                                          Notes
                                          <input
                                            className="admin-input"
                                            value={editForm.notes}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                notes: e.target.value,
                                              })
                                            }
                                          />
                                        </label>
                                        <label className="admin-label">
                                          For
                                          <select
                                            className="admin-input"
                                            value={editForm.audience}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                audience: e.target.value,
                                              })
                                            }
                                          >
                                            <option>Unisex</option>
                                            <option>Men</option>
                                            <option>Women</option>
                                          </select>
                                        </label>
                                        <label className="admin-label">
                                          Vibe
                                          <input
                                            className="admin-input"
                                            autoComplete="off"
                                            placeholder="e.g. Fresh, Warm, Bold"
                                            value={editForm.vibe}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                vibe: e.target.value,
                                              })
                                            }
                                          />
                                        </label>
                                        <label className="admin-label">
                                          Type
                                          <input
                                            className="admin-input"
                                            autoComplete="off"
                                            placeholder="e.g. EDP, EDT, Parfum"
                                            value={editForm.type}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                type: e.target.value,
                                              })
                                            }
                                          />
                                        </label>
                                        <label className="admin-label">
                                          Image
                                          <ImagePicker
                                            value={editForm.image}
                                            onChange={url =>
                                              setEditForm({
                                                ...editForm,
                                                image: url,
                                              })
                                            }
                                          />
                                        </label>
                                        <label className="admin-label">
                                          Stock
                                          <input
                                            type="number"
                                            className="admin-input"
                                            value={editForm.stock}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                stock:
                                                  parseInt(e.target.value) || 0,
                                              })
                                            }
                                          />
                                        </label>
                                        <label className="admin-label">
                                          Status
                                          <select
                                            className="admin-input"
                                            value={editForm.status}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                status: e.target.value as
                                                  | "In stock"
                                                  | "Low stock"
                                                  | "Out of stock",
                                              })
                                            }
                                          >
                                            <option>In stock</option>
                                            <option>Low stock</option>
                                            <option>Out of stock</option>
                                          </select>
                                        </label>
                                        <label className="admin-label">
                                          Tone
                                          <input
                                            className="admin-input"
                                            value={editForm.tone}
                                            onChange={e =>
                                              setEditForm({
                                                ...editForm,
                                                tone: e.target.value,
                                              })
                                            }
                                          />
                                        </label>
                                        <div className="rounded-xl border border-black/[0.07] bg-white p-3 sm:col-span-2 lg:col-span-3">
                                          <div className="mb-3 text-[11px] font-bold uppercase tracking-[.12em] text-[#8f887d]">
                                            Premium bottle{" "}
                                            <span className="font-normal normal-case tracking-normal text-[#a8a196]">
                                              (optional)
                                            </span>
                                          </div>
                                          <div className="grid gap-3 sm:grid-cols-3">
                                            <label className="admin-label">
                                              Label{" "}
                                              <input
                                                className="admin-input"
                                                autoComplete="off"
                                                placeholder="e.g. Crystal flacon"
                                                value={editForm.premiumName}
                                                onChange={e =>
                                                  setEditForm({
                                                    ...editForm,
                                                    premiumName: e.target.value,
                                                  })
                                                }
                                              />
                                            </label>
                                            <label className="admin-label">
                                              Extra price (৳){" "}
                                              <input
                                                type="number"
                                                min={0}
                                                className="admin-input"
                                                value={editForm.premiumPrice}
                                                onChange={e =>
                                                  setEditForm({
                                                    ...editForm,
                                                    premiumPrice:
                                                      parseInt(
                                                        e.target.value
                                                      ) || 0,
                                                  })
                                                }
                                              />
                                            </label>
                                            <label className="admin-label">
                                              Stock{" "}
                                              <input
                                                type="number"
                                                min={0}
                                                className="admin-input"
                                                value={editForm.premiumStock}
                                                onChange={e =>
                                                  setEditForm({
                                                    ...editForm,
                                                    premiumStock:
                                                      parseInt(
                                                        e.target.value
                                                      ) || 0,
                                                  })
                                                }
                                              />
                                            </label>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="mt-4 flex flex-wrap gap-2">
                                        <button
                                          onClick={() => saveEdit(row.id)}
                                          disabled={updateProduct.isPending}
                                          className="admin-btn admin-btn-primary"
                                        >
                                          {updateProduct.isPending
                                            ? "Saving..."
                                            : "Save changes"}
                                        </button>
                                        <button
                                          onClick={() => setEditingId(null)}
                                          className="admin-btn admin-btn-outline"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ) : (
                                  <tr key={row.id}>
                                    <td className="py-4 font-semibold">
                                      {row.name}
                                      <div className="mt-0.5 text-[11px] font-normal text-[#8f887d] xl:hidden">
                                        {row.brand}
                                      </div>
                                      <div className="mt-0.5 truncate text-[11px] font-normal text-[#8f887d] lg:hidden">
                                        {row.status}
                                      </div>
                                      <div className="mt-2 flex gap-2 md:hidden">
                                        <button
                                          onClick={() => startEdit(row)}
                                          className="admin-btn admin-btn-outline px-2.5 py-1 text-[11px]"
                                        >
                                          Edit
                                        </button>
                                        <button
                                          onClick={() => {
                                            if (confirm(`Delete ${row.name}?`))
                                              deleteProduct.mutate({
                                                id: row.id,
                                              });
                                          }}
                                          className="admin-btn admin-btn-danger px-2.5 py-1 text-[11px]"
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    </td>
                                    <td className="hidden xl:table-cell">
                                      {row.brand}
                                    </td>
                                    <td className="whitespace-nowrap text-xs sm:text-sm">
                                      From ৳
                                      {minPrice(
                                        row.price,
                                        row.sizePrices
                                      ).toLocaleString("en-BD")}
                                    </td>
                                    <td>
                                      <div className="flex items-center gap-1.5">
                                        <span>{row.stock}</span>
                                        <button
                                          onClick={() =>
                                            quickAdjustStock(row.id, -1)
                                          }
                                          disabled={updateProduct.isPending}
                                          className="grid h-5 w-5 place-items-center rounded-full border border-black/15 text-xs hover:bg-black hover:text-white disabled:opacity-40"
                                          aria-label={`Decrease stock of ${row.name}`}
                                        >
                                          −
                                        </button>
                                        <button
                                          onClick={() =>
                                            quickAdjustStock(row.id, 1)
                                          }
                                          disabled={updateProduct.isPending}
                                          className="grid h-5 w-5 place-items-center rounded-full border border-black/15 text-xs hover:bg-black hover:text-white disabled:opacity-40"
                                          aria-label={`Increase stock of ${row.name}`}
                                        >
                                          +
                                        </button>
                                      </div>
                                      <div className="mt-1 max-w-[160px] text-xs text-[#8f887d]">
                                        {Object.entries(
                                          parseSizePrices(row.sizeStocks)
                                        )
                                          .map(([s, q]) => `${s}: ${q}`)
                                          .join(" · ")}
                                      </div>
                                    </td>
                                    <td className="hidden lg:table-cell">
                                      <span
                                        className={`admin-chip ${row.status === "Low stock" ? "bg-[#f6e7e2] text-[#b04a37]" : row.status === "Out of stock" ? "bg-red-100 text-red-700" : "bg-[#e8efe4] text-[#54724c]"}`}
                                      >
                                        {row.status}
                                      </span>
                                    </td>
                                    <td className="hidden text-right md:table-cell">
                                      <div className="flex justify-end gap-2">
                                        <button
                                          onClick={() => startEdit(row)}
                                          className="admin-btn admin-btn-outline px-2.5 py-1 text-[11px]"
                                        >
                                          Edit
                                        </button>
                                        <button
                                          onClick={() => {
                                            if (confirm(`Delete ${row.name}?`))
                                              deleteProduct.mutate({
                                                id: row.id,
                                              });
                                          }}
                                          className="admin-btn admin-btn-danger px-2.5 py-1 text-[11px]"
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </Fragment>
                            ))}
                          </tbody>
                        </table>
                      )}
                      {!productsLoading &&
                        !productsError &&
                        filteredProducts.length === 0 && (
                          <div className="py-10 text-center text-sm text-[#8f887d]">
                            {products.length === 0
                              ? "No products yet. Click + Add new to create your first one."
                              : "No products match this search."}
                          </div>
                        )}
                    </div>
                  </>
                ) : current.path === "/admin/orders" ? (
                  <>
                    <div className="admin-card flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-end lg:justify-between">
                      <div className="relative min-w-0 flex-1 lg:max-w-sm">
                        <Search
                          size={14}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a8a196]"
                        />
                        <input
                          value={orderSearch}
                          onChange={e => setOrderSearch(e.target.value)}
                          placeholder="Search id, name, phone, TrxID..."
                          className="admin-input pl-9"
                        />
                      </div>
                      <div className="flex flex-wrap items-end gap-2">
                        <label className="admin-label">
                          From
                          <input
                            type="date"
                            value={exportFrom}
                            onChange={e => setExportFrom(e.target.value)}
                            className="admin-input w-auto py-2 text-xs"
                          />
                        </label>
                        <label className="admin-label">
                          To
                          <input
                            type="date"
                            value={exportTo}
                            onChange={e => setExportTo(e.target.value)}
                            className="admin-input w-auto py-2 text-xs"
                          />
                        </label>
                        <button
                          onClick={() => exportOrders("excel")}
                          className="admin-btn admin-btn-primary"
                        >
                          <Download size={13} /> Excel
                        </button>
                        <button
                          onClick={() => exportOrders("json")}
                          className="admin-btn admin-btn-outline"
                        >
                          <Download size={13} /> JSON
                        </button>
                      </div>
                    </div>
                    {ordersQuery.isLoading ? (
                      <div className="py-10 text-center text-sm text-[#8f887d]">
                        Loading orders...
                      </div>
                    ) : (
                      <div>
                        <div className="grid gap-4">
                          {filteredOrders.map(order => {
                            const paid = order.paidAmount ?? 0;
                            const due = Math.max(0, order.total - paid);
                            return (
                              <div
                                key={order.id}
                                className="admin-card p-4 sm:p-5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] pb-4">
                                  <div className="flex items-center gap-3">
                                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f1ece1] text-[11px] font-bold text-[#8a6f45]">
                                      #{order.id}
                                    </span>
                                    <div>
                                      <div className="font-bold">
                                        #UKIZ-{order.id}
                                      </div>
                                      <div className="mt-0.5 text-xs text-[#8f887d]">
                                        {new Date(
                                          order.createdAt
                                        ).toLocaleString("en-GB", {
                                          day: "numeric",
                                          month: "short",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <OrderStatusPill status={order.status} />
                                    <select
                                      value={
                                        statusOptions.includes(order.status)
                                          ? order.status
                                          : "Pending"
                                      }
                                      onChange={e => {
                                        setUpdatingOrderId(order.id);
                                        updateOrderStatus.mutate({
                                          id: order.id,
                                          status: e.target.value as
                                            | "Pending"
                                            | "Processing"
                                            | "Shipped"
                                            | "Delivered"
                                            | "Cancelled",
                                        });
                                      }}
                                      disabled={
                                        updateOrderStatus.isPending &&
                                        updatingOrderId === order.id
                                      }
                                      className="admin-input w-auto px-3 py-1.5 text-xs font-semibold"
                                    >
                                      <option>Pending</option>
                                      <option>Processing</option>
                                      <option>Shipped</option>
                                      <option>Delivered</option>
                                      <option>Cancelled</option>
                                    </select>
                                  </div>
                                </div>
                                <div className="grid gap-5 py-4 md:grid-cols-[1fr_1.2fr_.9fr]">
                                  <div>
                                    <div className="text-xs font-bold uppercase tracking-[.13em] text-[#8f887d]">
                                      Customer
                                    </div>
                                    <div className="mt-1.5 text-sm font-semibold">
                                      {order.customerName}
                                    </div>
                                    <div className="mt-0.5 text-xs text-[#8f887d]">
                                      {order.customerEmail}
                                    </div>
                                    <div className="mt-0.5 text-xs text-[#8f887d]">
                                      {order.phone ?? ""}
                                    </div>
                                    <div className="mt-1.5 text-xs leading-relaxed text-[#777269]">
                                      {order.name} · {order.address ?? ""}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold uppercase tracking-[.13em] text-[#8f887d]">
                                      Items / {order.items.length}
                                    </div>
                                    <div className="mt-1.5 grid gap-2">
                                      {order.items.map((item, index) => (
                                        <div
                                          key={index}
                                          className="flex items-center gap-2.5 text-sm"
                                        >
                                          <img
                                            src={item.image}
                                            alt={item.name}
                                            className="h-10 w-9 rounded-lg object-cover mix-blend-multiply"
                                          />
                                          <div className="min-w-0">
                                            <div className="truncate font-semibold">
                                              {item.name}
                                            </div>
                                            <div className="text-xs text-[#8f887d]">
                                              {item.size} × {item.quantity}
                                              {item.premium
                                                ? ` + ${item.premium}`
                                                : ""}
                                            </div>
                                          </div>
                                          <span className="ml-auto whitespace-nowrap pl-2 text-[#777269]">
                                            ৳
                                            {(
                                              item.price * item.quantity
                                            ).toLocaleString("en-BD")}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-xs font-bold uppercase tracking-[.13em] text-[#8f887d]">
                                      Payment
                                    </div>
                                    <div className="mt-1.5 text-sm font-semibold">
                                      {order.paymentMethod === "online"
                                        ? "bKash / Nagad (full payment)"
                                        : order.delivery > 0
                                          ? "Advance delivery charge + COD"
                                          : "Cash on Delivery"}
                                    </div>
                                    <div className="mt-0.5 text-xs text-[#8f887d]">
                                      {(
                                        DELIVERY_ZONE_LABELS as Record<
                                          string,
                                          string
                                        >
                                      )[order.zone ?? ""] ??
                                        order.zone ??
                                        ""}
                                    </div>
                                    <div className="mt-0.5 text-xs text-[#8f887d]">
                                      Paid ৳{paid.toLocaleString("en-BD")} · Due
                                      ৳{due.toLocaleString("en-BD")}
                                    </div>
                                    <div
                                      className={`mt-1 text-xs font-semibold ${order.paymentStatus === "paid" || order.paymentStatus === "advance_paid" ? "text-[#54724c]" : order.paymentStatus === "failed" || order.paymentStatus === "cancelled" ? "text-red-600" : "text-[#b04a37]"}`}
                                    >
                                      Payment:{" "}
                                      {paymentStatusLabel(order.paymentStatus)}
                                      {order.paymentProvider
                                        ? ` · ${order.paymentProvider}`
                                        : ""}
                                    </div>
                                    {order.senderNumber ? (
                                      <div className="mt-0.5 text-xs text-[#8f887d]">
                                        From {order.senderNumber}
                                      </div>
                                    ) : null}
                                    {order.trxId ? (
                                      <div className="mt-0.5 text-xs text-[#8f887d]">
                                        Trx {order.trxId}
                                      </div>
                                    ) : null}
                                    {order.paymentStatus === "verifying" ? (
                                      <div className="mt-2 rounded-xl border border-[#a4824e]/40 bg-[#a4824e]/10 p-3">
                                        <div className="text-[11px] font-bold uppercase tracking-[.1em] text-[#8e7650]">
                                          Advance ৳
                                          {order.delivery.toLocaleString(
                                            "en-BD"
                                          )}{" "}
                                          awaiting verification
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                          <button
                                            onClick={() => {
                                              setUpdatingOrderId(order.id);
                                              verifyPayment.mutate({
                                                id: order.id,
                                                action: "confirm",
                                              });
                                            }}
                                            disabled={verifyPayment.isPending}
                                            className="admin-btn admin-btn-primary px-3 py-1.5 text-[11px]"
                                          >
                                            Confirm advance
                                          </button>
                                          <button
                                            onClick={() => {
                                              setUpdatingOrderId(order.id);
                                              verifyPayment.mutate({
                                                id: order.id,
                                                action: "reject",
                                              });
                                            }}
                                            disabled={verifyPayment.isPending}
                                            className="admin-btn admin-btn-danger px-3 py-1.5 text-[11px]"
                                          >
                                            Reject
                                          </button>
                                        </div>
                                      </div>
                                    ) : null}
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-4 text-sm">
                                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-[#777269]">
                                    <span>
                                      Subtotal{" "}
                                      <span className="font-semibold text-[#151515]">
                                        ৳
                                        {order.subtotal.toLocaleString("en-BD")}
                                      </span>
                                    </span>
                                    <span>
                                      Delivery{" "}
                                      <span className="font-semibold text-[#151515]">
                                        {order.delivery === 0
                                          ? "Free"
                                          : `৳${order.delivery.toLocaleString("en-BD")}`}
                                      </span>
                                    </span>
                                    {order.discount ? (
                                      <span>
                                        Coupon {order.couponCode}{" "}
                                        <span className="font-semibold text-[#54724c]">
                                          −৳
                                          {order.discount.toLocaleString(
                                            "en-BD"
                                          )}
                                        </span>
                                      </span>
                                    ) : null}
                                  </div>
                                  <div className="text-base font-bold">
                                    Total ৳{order.total.toLocaleString("en-BD")}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {filteredOrders.length === 0 && (
                          <div className="rounded-xl border border-dashed border-black/[0.07] py-14 text-center text-sm text-[#8f887d]">
                            {liveOrders.length === 0
                              ? "No orders yet. New customer orders will appear here."
                              : "No orders match these filters."}
                          </div>
                        )}
                        {filteredOrders.length > 0 &&
                          filteredOrders.length >= liveOrders.length &&
                          liveOrders.length >= ordersLimit && (
                            <button
                              onClick={() => setOrdersLimit(l => l + 100)}
                              disabled={ordersQuery.isFetching}
                              className="admin-btn admin-btn-outline mx-auto mt-5"
                            >
                              {ordersQuery.isFetching
                                ? "Loading..."
                                : "Load more orders"}
                            </button>
                          )}
                      </div>
                    )}
                    {ordersQuery.isError && (
                      <div className="py-10 text-center text-sm">
                        <p className="text-red-600">Could not load orders.</p>
                        <button
                          onClick={() => ordersQuery.refetch()}
                          className="mt-3 admin-btn admin-btn-outline"
                        >
                          Retry
                        </button>
                      </div>
                    )}
                  </>
                ) : current.path === "/admin/contacts" ? (
                  <div className="grid gap-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-[#8f887d]">
                        {
                          (contactsQuery.data ?? []).filter(
                            row => row.status !== "resolved"
                          ).length
                        }{" "}
                        unresolved
                      </p>
                      <button
                        onClick={() => contactsQuery.refetch()}
                        className="admin-btn admin-btn-outline"
                        disabled={contactsQuery.isFetching}
                      >
                        {contactsQuery.isFetching ? "Refreshing..." : "Refresh"}
                      </button>
                    </div>
                    {contactsQuery.isLoading ? (
                      <div className="py-10 text-center text-sm text-[#8f887d]">
                        Loading messages...
                      </div>
                    ) : (contactsQuery.data ?? []).length === 0 ? (
                      <div className="rounded-xl border border-dashed border-black/[0.07] py-14 text-center text-sm text-[#8f887d]">
                        No contact messages yet.
                      </div>
                    ) : (
                      <div className="grid gap-4">
                        {(contactsQuery.data ?? []).map(message => (
                          <article
                            key={message.id}
                            className="admin-card p-4 sm:p-5"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold">
                                    {message.name}
                                  </span>
                                  <span
                                    className={`admin-chip ${message.status === "resolved" ? "bg-[#e8efe4] text-[#54724c]" : "bg-[#f1ece1] text-[#8a6f45]"}`}
                                  >
                                    {message.status}
                                  </span>
                                </div>
                                <a
                                  href={`mailto:${message.email}`}
                                  className="mt-1 block truncate text-sm text-[#8a6f45] hover:underline"
                                >
                                  {message.email}
                                </a>
                              </div>
                              <select
                                value={message.status}
                                onChange={event =>
                                  updateContactStatus.mutate({
                                    id: message.id,
                                    status: event.target.value as
                                      "new" | "notified" | "read" | "resolved",
                                  })
                                }
                                className="admin-input w-auto px-3 py-1.5 text-xs font-semibold"
                              >
                                <option value="new">New</option>
                                <option value="notified">Notified</option>
                                <option value="read">Read</option>
                                <option value="resolved">Resolved</option>
                              </select>
                            </div>
                            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#5f5a51]">
                              {message.message}
                            </p>
                            <div className="mt-4 border-t border-black/[0.06] pt-3 text-[11px] text-[#8f887d]">
                              Received{" "}
                              {new Date(message.createdAt).toLocaleString(
                                "en-GB"
                              )}
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                ) : current.path === "/admin/customers" ? (
                  <>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="relative w-full sm:w-80">
                        <Search
                          size={14}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a8a196]"
                        />
                        <input
                          value={customerSearch}
                          onChange={event =>
                            setCustomerSearch(event.target.value)
                          }
                          placeholder="Search name, email, phone..."
                          className="admin-input pl-9"
                        />
                      </div>
                      <span className="admin-chip self-start bg-[#f1ece1] text-[#8a6f45] sm:self-auto">
                        {(customersQuery.data ?? []).length} customers
                      </span>
                    </div>
                    {customersQuery.isLoading ? (
                      <div className="py-10 text-center text-sm text-[#8f887d]">
                        Loading customers...
                      </div>
                    ) : customersQuery.isError ? (
                      <div className="py-10 text-center text-sm">
                        <p className="text-red-600">
                          Could not load customers.
                        </p>
                        <button
                          onClick={() => customersQuery.refetch()}
                          className="mt-3 admin-btn admin-btn-outline"
                        >
                          Retry
                        </button>
                      </div>
                    ) : (
                      <div className="admin-card overflow-x-auto">
                        <table className="admin-table min-w-[320px] md:min-w-[420px] lg:min-w-[760px]">
                          <thead>
                            <tr>
                              <th className="py-3">Customer</th>
                              <th className="hidden xl:table-cell">Email</th>
                              <th className="hidden xl:table-cell">Phone</th>
                              <th>Orders</th>
                              <th>Spent</th>
                              <th className="hidden md:table-cell">Joined</th>
                              <th className="hidden lg:table-cell">
                                Last sign-in
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredCustomers.map(row => {
                              const mine = liveOrders.filter(
                                o => o.customerId === row.id
                              );
                              const spent = mine.reduce(
                                (s, o) => s + o.total,
                                0
                              );
                              return (
                                <tr key={row.id}>
                                  <td className="py-4 font-semibold">
                                    {row.name}
                                    <div className="mt-0.5 text-[11px] font-normal text-[#8f887d] xl:hidden">
                                      {row.email}
                                    </div>
                                    <div className="text-[11px] font-normal text-[#8f887d] xl:hidden">
                                      {row.phone ?? "—"}
                                    </div>
                                  </td>
                                  <td className="hidden xl:table-cell">
                                    {row.email}
                                  </td>
                                  <td className="hidden xl:table-cell">
                                    {row.phone ?? "—"}
                                  </td>
                                  <td>{mine.length}</td>
                                  <td>৳{spent.toLocaleString("en-BD")}</td>
                                  <td className="hidden md:table-cell">
                                    {new Date(row.createdAt).toLocaleDateString(
                                      "en-GB",
                                      {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      }
                                    )}
                                  </td>
                                  <td className="hidden lg:table-cell">
                                    {new Date(
                                      row.lastSignedIn
                                    ).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {filteredCustomers.length === 0 && (
                          <div className="py-10 text-center text-sm text-[#8f887d]">
                            No customers yet. New sign-ups will appear here.
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : current.path === "/admin/coupons" ? (
                  <CouponsSection />
                ) : (
                  <SettingsSection />
                )}
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function AdminRoute({ login = false }: { login?: boolean }) {
  return login ? <AdminLogin /> : <AdminDashboard />;
}
