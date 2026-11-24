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
      <div className="promo-card relative w-full max-w-md overflow-hidden rounded-2xl border border-black/[0.07] bg-white text-[#171613] shadow-2xl">
        <div className="relative px-6 pb-2 pt-7">
          <button
            onClick={dismiss}
            aria-label="Close offer"
            className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg border border-black/10 text-[#8a8378] transition-colors hover:border-black/25 hover:text-[#171613]"
          >
            <X size={14} />
          </button>
          <div className="eyebrow">A note from the house</div>
          <h2
            id="promo-popup-title"
            className="mt-2 max-w-xs font-serif text-3xl leading-[1.1] tracking-[-.02em]"
          >
            {content.popupTitle}
          </h2>
        </div>
        <div className="px-6 pb-6 pt-3">
          <p className="text-sm leading-relaxed text-[#7a746a]">
            {content.popupMessage}
          </p>
          {content.popupCode ? (
            <button
              type="button"
              onClick={copyCode}
              className="group mt-5 flex w-full items-center justify-between gap-4 rounded-xl border border-[#b08c4f]/30 bg-[#f6f0e4] px-4 py-3.5 text-left transition-colors hover:border-[#b08c4f]"
            >
              <span>
                <span className="block text-[10px] font-semibold uppercase tracking-[.14em] text-[#8a7351]">
                  Discount code
                </span>
                <span className="mt-1 block font-serif text-xl tracking-[.12em]">
                  {content.popupCode}
                </span>
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8a7351]">
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </span>
            </button>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-3">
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
              className="text-xs font-medium text-[#7a746a] underline underline-offset-4 hover:text-[#171613]"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
