import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Check, Copy, X } from "lucide-react";
import { toast } from "sonner";
import type { SiteContent } from "@shared/siteContent";

const DISMISS_KEY = "ukiz-promo-dismissed";

/**
 * Homepage discount popup. Content and delay are managed from the admin panel
 * (Website → Popup); it shows once per browser session after the delay.
 */
export function PromoPopup({
  content,
  delayMs,
}: {
  content: SiteContent;
  delayMs: number;
}) {
  const enabled = content.popupEnabled === "yes";
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY)) return;
    } catch {
      // Private mode — still show, just without persistence.
    }
    const timer = window.setTimeout(() => setOpen(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [enabled, delayMs]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const dismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(content.popupCode);
      setCopied(true);
      toast.success(`Code ${content.popupCode} copied.`);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Could not copy — select the code manually.");
    }
  };

  if (!open || !enabled) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-popup-title"
    >
      <button
        className="absolute inset-0 bg-[#151515]/60 backdrop-blur-[3px]"
        onClick={dismiss}
        aria-label="Close offer"
      />
      <div className="promo-card relative w-full max-w-md overflow-hidden rounded-[1.6rem] bg-[#f3f0e9] text-[#151515] shadow-[0_40px_90px_rgba(0,0,0,.45)]">
        <div className="hero-grid relative bg-[#1a1a18] px-7 pb-8 pt-9 text-[#f5f0e6]">
          <button
            onClick={dismiss}
            aria-label="Close offer"
            className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white hover:text-white"
          >
            <X size={14} />
          </button>
          <div className="eyebrow text-[#c7a970]">A note from the house</div>
          <h2
            id="promo-popup-title"
            className="serif mt-3 max-w-xs text-4xl leading-[1.05]"
          >
            {content.popupTitle}
          </h2>
        </div>
        <div className="px-7 py-7">
          <p className="text-sm leading-relaxed text-[#625d55]">
            {content.popupMessage}
          </p>
          {content.popupCode ? (
            <button
              type="button"
              onClick={copyCode}
              className="group mt-6 flex w-full items-center justify-between gap-4 rounded-xl border border-dashed border-[#a4824e]/60 bg-[#e9e1d2] px-5 py-4 text-left transition-colors hover:border-[#a4824e]"
            >
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[.16em] text-[#806b4b]">
                  Discount code
                </span>
                <span className="mt-1 block text-xl font-extrabold tracking-[.18em]">
                  {content.popupCode}
                </span>
              </span>
              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.12em] text-[#806b4b]">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </span>
            </button>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/collection"
              onClick={dismiss}
              className="primary-button dark"
            >
              {content.popupCtaLabel || "Shop the edit"}{" "}
              <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={dismiss}
              className="text-xs font-bold uppercase tracking-[.12em] text-[#777269] underline underline-offset-4"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
