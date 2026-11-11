#!/usr/bin/env node
/**
 * Google customer sign-in readiness check.
 *
 *   node scripts/google-auth-check.mjs        (or: npm run auth:check)
 *
 * Verifies the three things that have to line up for "Continue with Google":
 *   1. the local .env carries the public Supabase URL + anon key (VITE_ copies
 *      are what the browser bundle reads),
 *   2. that anon key is accepted by the project,
 *   3. the Google provider is actually enabled in Supabase Auth.
 *
 * Exits 0 when sign-in should work, 1 when something is still missing.
 */
import "dotenv/config";

const env = process.env;
const pick = (...keys) => keys.map(key => env[key]?.trim() ?? "").find(Boolean) ?? "";

const supabaseUrl = pick("SUPABASE_URL", "VITE_SUPABASE_URL").replace(/\/+$/, "");
const anonKey = pick("SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY");
const serviceKey = pick("SUPABASE_SERVICE_KEY");
const viteUrl = env.VITE_SUPABASE_URL?.trim() ?? "";
const viteAnon = env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";

const rows = [];
const add = (state, label, detail) => rows.push({ state, label, detail });

async function getSettings(key) {
  const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

if (!supabaseUrl) {
  add("FAIL", "SUPABASE_URL", "not set in .env");
}
if (!anonKey) {
  add("FAIL", "SUPABASE_ANON_KEY", "not set in .env - Dashboard > Project Settings > API keys > anon/public");
} else {
  add("PASS", "SUPABASE_ANON_KEY", `present (${anonKey.slice(0, 12)}...)`);
}
if (!viteUrl) {
  add("FAIL", "VITE_SUPABASE_URL", "not set - the browser cannot build the OAuth redirect");
} else {
  add("PASS", "VITE_SUPABASE_URL", viteUrl);
}
if (!viteAnon) {
  add("FAIL", "VITE_SUPABASE_ANON_KEY", "not set - the browser bundle cannot start OAuth without it");
} else {
  add("PASS", "VITE_SUPABASE_ANON_KEY", `present (${viteAnon.slice(0, 12)}...)`);
}

if (supabaseUrl) {
  const adminKey = serviceKey || anonKey;
  if (!adminKey) {
    add("SKIP", "Supabase reachability", "no key to query with");
  } else {
    try {
      const settings = await getSettings(adminKey);
      add("PASS", "Supabase reachable", supabaseUrl);
      add(
        settings.external?.google ? "PASS" : "FAIL",
        "Google provider",
        settings.external?.google
          ? "enabled in Authentication > Providers"
          : "disabled - Dashboard > Authentication > Providers > Google (needs a Google Cloud OAuth client ID + secret)"
      );
    } catch (error) {
      add("FAIL", "Supabase reachability", `${supabaseUrl} - ${error instanceof Error ? error.message : error}`);
    }
  }

  // The authoritative end-to-end check: does GoTrue start a Google OAuth flow?
  if (anonKey) {
    try {
      const probe = new URL(`${supabaseUrl}/auth/v1/authorize`);
      probe.searchParams.set("provider", "google");
      probe.searchParams.set("redirect_to", "http://localhost:3000/auth/callback");
      const response = await fetch(probe, {
        headers: { apikey: anonKey },
        redirect: "manual",
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location") ?? "";
        if (location.includes("accounts.google.com")) {
          add("PASS", "OAuth round-trip", "authorize redirects to accounts.google.com");
        } else {
          add("WARN", "OAuth round-trip", `redirects to ${location.slice(0, 80)}`);
        }
      } else {
        const body = await response.text();
        add("FAIL", "OAuth round-trip", `HTTP ${response.status} - ${body.slice(0, 160).replace(/\s+/g, " ")}`);
      }
    } catch (error) {
      add("FAIL", "OAuth round-trip", error instanceof Error ? error.message : String(error));
    }
  }
}

const icon = { PASS: "[ok]  ", FAIL: "[miss]", WARN: "[warn]", SKIP: "[skip]" };
console.log("\nGoogle sign-in readiness\n");
for (const row of rows) {
  console.log(`  ${icon[row.state] ?? "?"} ${row.label.padEnd(26)} ${row.detail}`);
}

const failures = rows.filter(row => row.state === "FAIL");
console.log("");
if (failures.length === 0) {
  console.log('Ready. Restart "npm run dev" (Vite reads .env at startup) and try "Continue with Google" on /signin.');
  process.exit(0);
}
console.log(`${failures.length} item(s) still needed.`);
console.log('Setup guide: README.md > "Google customer sign-in".');
process.exit(1);
