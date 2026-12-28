"use client";

import React, { useState } from "react";
import { track } from "@/lib/analytics";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const inputCls = "min-w-0 w-full border border-outline-variant rounded-md bg-white px-3 py-2.5 text-sm text-on-surface";

/** Bulk gifting on the gifting page: how many pieces, and who to call. */
export default function GiftQuoteForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    setError("");
    try {
      const res = await fetch(`${BACKEND_URL}/api/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, quantity: Number(fields.quantity) }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message);
      setState("sent");
      track("generate_lead", { lead_source: "bulk_gifting" });
    } catch (err) {
      setError((err as Error).message || "Could not send your request. Please try again.");
      setState("idle");
      track("form_error", { form_name: "bulk_gifting", reason: "request_failed" });
    }
  };

  return (
    <section aria-label="Bulk gifting" className="mb-6 rounded-xl border border-outline-variant/40 bg-surface-container-low p-4 md:p-5">
      <h2 className="font-headline-md text-lg text-on-surface">Gifting in bulk?</h2>
      <p className="text-xs text-on-surface-variant mb-3">Tell us how many pieces you need and we will call you with a quote.</p>
      {state === "sent" ? (
        <p role="status" className="text-sm text-on-surface">Thank you. We have your request and will call you with the quote.</p>
      ) : (
        <form data-track-form="bulk_gifting" onSubmit={submit} className="grid gap-2 sm:grid-cols-3">
          <input name="quantity" type="number" inputMode="numeric" required min={1} max={10000} step={1} placeholder="How many pieces? *" aria-label="Number of pieces" className={inputCls} />
          <input name="name" required maxLength={80} autoComplete="name" placeholder="Your name *" aria-label="Your name" className={inputCls} />
          <input name="phone" type="tel" required maxLength={20} autoComplete="tel" placeholder="Phone / WhatsApp number *" aria-label="Phone number" className={inputCls} />
          <input name="message" maxLength={500} placeholder="Occasion, date, budget (optional)" aria-label="Message" className={`${inputCls} sm:col-span-2`} />
          <button type="submit" disabled={state === "sending"} className="press rounded-md bg-[#8B1A1A] text-white font-label-md text-xs uppercase tracking-widest py-3 cursor-pointer disabled:opacity-60">
            {state === "sending" ? "Sending…" : "Get a Quote"}
          </button>
          {error && <p role="alert" className="text-xs text-rose-700 sm:col-span-3">{error}</p>}
        </form>
      )}
    </section>
  );
}
