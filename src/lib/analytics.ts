/**
 * All tracking goes through this file. Nothing else may call gtag.
 *
 * To add an event: add its name and parameters to Events, then call track().
 * Never send names, emails, phone numbers or addresses.
 */

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-NGXKNPQGRB";

// Only the live site sends data. Local and preview builds print events to the console.
export const ANALYTICS_LIVE =
  process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview";

export interface Item {
  item_id: string;
  item_name: string;
  item_category?: string;
  price: number;
  quantity: number;
}

export type FormName = "quote" | "bulk_gifting" | "checkout" | "contact";

interface Cart {
  currency: "INR";
  value: number;
  items: Item[];
}

export interface Events {
  view_item_list: { item_list_name: string; items: Item[] };
  select_item: { item_list_name: string; items: Item[] };
  view_item: Cart;
  search: { search_term: string };
  add_to_cart: Cart;
  remove_from_cart: Cart;
  view_cart: Cart;
  begin_checkout: Cart;
  add_payment_info: Cart & { payment_type: string };
  purchase: Cart & { transaction_id: string };
  payment_failure: { reason: string; value: number; currency: "INR" };
  generate_lead: { lead_source: "quote" | "bulk_gifting"; item_id?: string };
  button_click: { button_text: string; page_path: string };
  form_begin: { form_name: FormName };
  form_attempt: { form_name: FormName };
  form_error: { form_name: FormName; reason: "invalid_field" | "request_failed" };
  call_click: { page_path: string };
  whatsapp_click: { page_path: string };
  email_click: { page_path: string };
}

declare global {
  interface Window {
    // Defined by the Google tag in app/layout.tsx. It queues until gtag.js has loaded.
    gtag?: (command: "event", name: string, params: object) => void;
  }
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const COUNTED = ["whatsapp_click", "call_click", "form_begin", "form_attempt", "generate_lead"];

/** Counts visits, clicks and forms for the admin panel's Visitor Activity tab. */
export function countEvent(name: string, form?: string) {
  const path = window.location.pathname;
  if (path.startsWith("/admin")) return;
  // keepalive lets it finish when the click leaves the page
  fetch(`${BACKEND_URL}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, path, form }),
    keepalive: true,
  }).catch(() => {});
}

export function track<N extends keyof Events>(name: N, params: Events[N]) {
  // A tracking problem must never break the page or the checkout.
  try {
    if (typeof window === "undefined" || window.location.pathname.startsWith("/admin")) return;
    if (COUNTED.includes(name)) countEvent(name, (params as { form_name?: string }).form_name);
    if (!ANALYTICS_LIVE) return console.debug("[analytics]", name, params);
    window.gtag?.("event", name, params);
  } catch {}
}

/** A product or cart line, as GA4 wants it. */
export function toItem(
  p: { _id?: string; id?: string; name: string; category?: string; price: number | string },
  quantity = 1,
): Item {
  return {
    item_id: String(p._id || p.id),
    item_name: p.name,
    item_category: p.category,
    price: Number(p.price),
    quantity,
  };
}

/** Value and items for the cart events. */
export function cart(items: Item[]): Cart {
  return { currency: "INR", value: items.reduce((sum, i) => sum + i.price * i.quantity, 0), items };
}

/** Counts each order once, even if this is called again for the same one. */
export function trackPurchase(transactionId: string, value: number, items: Item[]) {
  const key = `tracked_purchase_${transactionId}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {}
  track("purchase", { ...cart(items), value, transaction_id: transactionId });
}
