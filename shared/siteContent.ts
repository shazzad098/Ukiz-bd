// Editable homepage copy. Every string here can be overridden from the admin
// panel (Website → Homepage). The defaults reproduce the original design, so a
// fresh install looks identical until the owner edits something.

const DEFAULTS = {
  // Hero -----------------------------------------------------------------
  heroEyebrow: "Chapter 01 / The considered edit",
  heroTitle: "Scent is",
  heroTitleAccent: "a signature.",
  heroSubtitle:
    "A considered collection of modern fragrance, selected for the way you move — not the way you’re told to.",
  heroPrimaryLabel: "Explore collection",
  heroPrimaryHref: "#collection",
  heroSecondaryLabel: "Find your scent",
  heroSecondaryHref: "#finder",
  heroImage: "",
  heroProductId: "",

  // Trust strip ----------------------------------------------------------
  trust1Title: "Authenticity, always",
  trust1Copy: "Curated, verified bottles",
  trust2Title: "Small & considered",
  trust2Copy: "Decants for every mood",
  trust3Title: "Made to arrive",
  trust3Copy: "Nationwide delivery",
  trust4Title: "Checkout, secured",
  trust4Copy: "Safe from start to finish",

  // Collection grid ------------------------------------------------------
  collectionEyebrow: "The first impression",
  collectionTitle: "The edit, at a glance.",
  collectionDescription:
    "A tight selection of compositions that hold their own, from skin-close musks to unapologetic ambers.",

  // Story ----------------------------------------------------------------
  storyEyebrow: "A little more than a bottle",
  storyTitle: "Fragrance is the closest thing to time travel.",
  storyBody:
    "UKIZ-BD is a slower way to discover perfume. We look for balance, materiality and the little details that make a scent feel like it has always belonged to you.",
  storyImage:
    "https://plus.unsplash.com/premium_photo-1679106770086-f4355693be1b?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  storyBadge: "From the atelier / 03",

  // Categories -----------------------------------------------------------
  categoriesEyebrow: "Follow your nose",
  categoriesTitle: "Shop by feeling.",
  categoriesDescription: "Choose a fragrance family from the live collection.",

  // Scent finder ---------------------------------------------------------
  finderEyebrow: "The scent index / 01",
  finderTitle: "Find the one that feels like you.",
  finderDescription:
    "A three-step edit for the way you move through a day, a room, or a memory.",

  // More to explore ------------------------------------------------------
  moreEyebrow: "From the collection",
  moreTitle: "More to explore.",

  // Why UKIZ-BD ----------------------------------------------------------
  whyEyebrow: "A more considered way to explore",
  whyTitle: "The good part is finding your own.",
  whyBody:
    "Start small, learn what you love, and choose your next scent with confidence.",
  why1Title: "Try before you commit.",
  why1Copy:
    "Explore a fragrance in a size that fits your day before choosing a larger bottle.",
  why2Title: "A considered edit.",
  why2Copy:
    "Browse by scent family, notes, mood, or the way you want a fragrance to feel.",
  why3Title: "Made to arrive.",
  why3Copy:
    "Choose nationwide delivery from Dhaka, with clear order and exchange information.",

  // Closing CTA ----------------------------------------------------------
  ctaEyebrow: "The next good thing",
  ctaTitle: "A little more conversation. A lot more scent.",
  ctaBody:
    "Need a recommendation or want to ask about an upcoming drop? We would love to help you find your next favourite.",
  ctaLabel: "Talk to the team",
  ctaHref: "/contact",

  // Footer ---------------------------------------------------------------
  footerTagline:
    "Modern fragrance for people who know that presence is felt before it is seen.",
  footerNote: "Dhaka · Bangladesh / Secure payments · Nationwide delivery",

  // Discount popup -------------------------------------------------------
  popupEnabled: "no",
  popupTitle: "A little something for you",
  popupMessage:
    "Take 10% off your first order — a quieter way to start your collection.",
  popupCode: "WELCOME10",
  popupCtaLabel: "Shop with this code",
  popupDelaySeconds: "6",
} satisfies Record<string, string>;

export type SiteContentKey = keyof typeof DEFAULTS;
export type SiteContent = Record<SiteContentKey, string>;

export const SITE_CONTENT_DEFAULTS: SiteContent = DEFAULTS;
export const SITE_CONTENT_KEYS = Object.keys(DEFAULTS) as SiteContentKey[];

/** Merge the stored key/value settings over the defaults. */
export function siteContentFromSettings(
  settings: Record<string, string> | undefined
): SiteContent {
  const content: SiteContent = { ...SITE_CONTENT_DEFAULTS };
  if (!settings) return content;
  for (const key of SITE_CONTENT_KEYS) {
    const value = settings[key];
    if (typeof value === "string") content[key] = value;
  }
  return content;
}

/** Popup delay in whole seconds, clamped to a sensible range. */
export function popupDelayMs(content: SiteContent): number {
  const seconds = Number(content.popupDelaySeconds);
  const safe = Number.isFinite(seconds) ? Math.min(60, Math.max(0, seconds)) : 6;
  return Math.round(safe * 1000);
}
