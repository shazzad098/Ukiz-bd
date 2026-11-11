import { trpc } from "@/lib/trpc";
import { FREE_DELIVERY_THRESHOLD } from "@shared/order";
import {
  popupDelayMs,
  siteContentFromSettings,
  type SiteContent,
} from "@shared/siteContent";

export const DEFAULT_SETTINGS = {
  announcement: "",
  merchantNumber: "",
  supportEmail: "",
  supportPhone: "",
  freeThreshold: FREE_DELIVERY_THRESHOLD,
};

export type PublicSettings = {
  announcement: string;
  merchantNumber: string;
  supportEmail: string;
  supportPhone: string;
  freeThreshold: number;
  content: SiteContent;
  popupDelayMs: number;
  isLoading: boolean;
};

export function usePublicSettings(): PublicSettings {
  const query = trpc.settings.public.useQuery(undefined, {
    staleTime: 0,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
  const data = query.data as Record<string, string> | undefined;
  const content = siteContentFromSettings(data);
  return {
    announcement: data?.announcement || DEFAULT_SETTINGS.announcement,
    merchantNumber: data?.merchantNumber || DEFAULT_SETTINGS.merchantNumber,
    supportEmail: data?.supportEmail || DEFAULT_SETTINGS.supportEmail,
    supportPhone: data?.supportPhone ?? "",
    freeThreshold: Number(data?.freeThreshold) || DEFAULT_SETTINGS.freeThreshold,
    content,
    popupDelayMs: popupDelayMs(content),
    isLoading: query.isLoading,
  };
}
