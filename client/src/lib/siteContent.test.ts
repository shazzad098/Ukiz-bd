import { describe, expect, it } from "vitest";
import {
  SITE_CONTENT_DEFAULTS,
  SITE_CONTENT_KEYS,
  popupDelayMs,
  siteContentFromSettings,
} from "@shared/siteContent";

describe("site content", () => {
  it("exposes a complete set of defaults", () => {
    expect(SITE_CONTENT_KEYS.length).toBeGreaterThan(30);
    for (const key of SITE_CONTENT_KEYS) {
      expect(typeof SITE_CONTENT_DEFAULTS[key]).toBe("string");
    }
    expect(SITE_CONTENT_DEFAULTS.heroTitle).toBe("Scent is");
    expect(SITE_CONTENT_DEFAULTS.popupEnabled).toBe("no");
  });

  it("merges stored overrides and keeps defaults for everything else", () => {
    const content = siteContentFromSettings({
      heroTitle: "Smell is",
      popupEnabled: "yes",
      popupCode: "QUIET15",
      unknownKey: "ignored",
    });
    expect(content.heroTitle).toBe("Smell is");
    expect(content.popupEnabled).toBe("yes");
    expect(content.popupCode).toBe("QUIET15");
    expect(content.heroTitleAccent).toBe(
      SITE_CONTENT_DEFAULTS.heroTitleAccent
    );
    expect(Object.keys(content)).toHaveLength(SITE_CONTENT_KEYS.length);
  });

  it("ignores blank / non-string stored values", () => {
    const content = siteContentFromSettings({
      heroSubtitle: "",
      heroEyebrow: undefined as unknown as string,
    });
    expect(content.heroSubtitle).toBe("");
    expect(content.heroEyebrow).toBe(SITE_CONTENT_DEFAULTS.heroEyebrow);
  });

  it("clamps the popup delay to 0–60 seconds", () => {
    const base = siteContentFromSettings({});
    expect(popupDelayMs({ ...base, popupDelaySeconds: "0" })).toBe(0);
    expect(popupDelayMs({ ...base, popupDelaySeconds: "12" })).toBe(12000);
    expect(popupDelayMs({ ...base, popupDelaySeconds: "999" })).toBe(60000);
    expect(popupDelayMs({ ...base, popupDelaySeconds: "-4" })).toBe(0);
    expect(popupDelayMs({ ...base, popupDelaySeconds: "abc" })).toBe(6000);
  });
});
