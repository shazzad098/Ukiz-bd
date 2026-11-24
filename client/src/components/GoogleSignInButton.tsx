import { useState } from "react";
import { toast } from "sonner";
import { beginGoogleSignIn, isBrowserSupabaseConfigured } from "@/lib/supabase";
import { rememberNext } from "@/lib/customer";

/**
 * Supabase returns terse provider errors. Turn the two that actually happen in
 * setup ("provider not enabled", "redirect URL not allowed") into something the
 * visitor — or the person configuring the project — can act on.
 */
function friendlyMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? "");
  const text = raw.toLowerCase();
  if (
    text.includes("provider is not enabled") ||
    text.includes("unsupported provider")
  ) {
    return "Google sign-in is not enabled for this site yet. Turn on Authentication → Providers → Google in Supabase.";
  }
  if (
    text.includes("redirect") &&
    (text.includes("not allowed") || text.includes("invalid"))
  ) {
    return "This domain is not allowed as a Supabase redirect URL. Add it under Authentication → URL Configuration.";
  }
  if (text.includes("not configured")) {
    return raw;
  }
  return raw || "Google sign-in could not start. Please try again.";
}

export default function GoogleSignInButton({
  label = "Continue with Google",
  nextPath,
}: {
  label?: string;
  nextPath?: string;
}) {
  const [pending, setPending] = useState(false);

  // No public Supabase URL/anon key means the OAuth redirect cannot even be
  // built. Rendering a button that always fails is worse than hiding it.
  if (!isBrowserSupabaseConfigured()) return null;

  const start = async () => {
    setPending(true);
    try {
      if (nextPath) rememberNext(nextPath);
      await beginGoogleSignIn();
    } catch (error) {
      toast.error(friendlyMessage(error));
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void start()}
      disabled={pending}
      className="mt-4 flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-black/10 bg-white px-5 text-sm font-semibold text-[#222] transition-colors hover:border-black/25 hover:bg-[#faf8f3] disabled:cursor-wait disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className="serif text-lg font-bold text-[#4285f4]"
      >
        G
      </span>
      {pending ? "Connecting to Google…" : label}
    </button>
  );
}
