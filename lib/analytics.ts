"use client";

export type CommerceItem = { item_id: string; item_name: string; item_category: string; price: number; quantity: number };

declare global {
  interface Window { dataLayer?: Array<Record<string, unknown>> }
}

export function trackEvent(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
  const current = JSON.parse(localStorage.getItem("nexo-events") || "[]") as Array<{ event: string; at: string }>;
  current.push({ event, at: new Date().toISOString() });
  localStorage.setItem("nexo-events", JSON.stringify(current.slice(-500)));
}

export function ecommerceEvent(event: string, items: CommerceItem[], value?: number) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  trackEvent(event, { ecommerce: { currency: "PEN", ...(value === undefined ? {} : { value }), items } });
}
