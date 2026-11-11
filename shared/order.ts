// Shared checkout constants — imported by both client and server so delivery
// fees, zones and payment details never drift between UI and order totals.

export const DELIVERY_ZONES = {
  inside: 80,
  near: 100,
  outside: 120,
} as const;

export type DeliveryZone = keyof typeof DELIVERY_ZONES;

export const DELIVERY_ZONE_LABELS: Record<DeliveryZone, string> = {
  inside: "Inside Dhaka",
  near: "Near Dhaka",
  outside: "Outside Dhaka",
};

export const FREE_DELIVERY_THRESHOLD = 3000;

export function deliveryFeeFor(zone: DeliveryZone, subtotal: number, threshold: number = FREE_DELIVERY_THRESHOLD): number {
  if (subtotal >= threshold) return 0;
  return DELIVERY_ZONES[zone] ?? DELIVERY_ZONES.outside;
}

export type PaymentMethod = "cod" | "online";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  online: "bKash / Nagad",
};

/** Official merchant number for bKash / Nagad Send Money. */
export const MERCHANT_SEND_MONEY_NUMBER = "01814108729";

/**
 * Money that must reach the shop before an order is confirmed. At minimum the
 * delivery charge is collected in advance; orders with free delivery owe
 * nothing up front.
 */
export function advanceDueFor(delivery: number): number {
  const amount = Math.round(Number(delivery) || 0);
  return amount > 0 ? amount : 0;
}

/**
 * Payment states used by orders:
 *  - unpaid      → nothing to collect up front (free delivery)
 *  - verifying   → customer says the advance was sent, admin has not checked yet
 *  - advance_paid→ admin verified the delivery charge; rest is cash on delivery
 *  - paid        → full amount settled (verified online payment)
 *  - failed / cancelled → advance rejected or online payment failed
 */
export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: "No advance required",
  verifying: "Advance awaiting verification",
  advance_paid: "Advance received",
  paid: "Paid in full",
  initiated: "Payment started",
  failed: "Payment failed",
  cancelled: "Payment cancelled",
};

export function paymentStatusLabel(status: string | null | undefined): string {
  const key = (status ?? "unpaid").trim();
  return PAYMENT_STATUS_LABELS[key] ?? key;
}
