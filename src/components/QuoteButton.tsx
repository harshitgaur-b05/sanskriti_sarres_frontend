"use client";

import React, { useRef, useState } from "react";
import { PHONE_HREF, SITE } from "@/lib/site";
import { track } from "@/lib/analytics";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const inputCls = "w-full border border-outline-variant rounded-md bg-white px-3 py-2.5 text-sm normal-case tracking-normal text-on-surface";

/** Takes the place of payment on quote-only pieces: call the shop, WhatsApp it, or leave a number. `compact` fits one row. */
export default function QuoteButton({ productId, productName, className, compact = false }: { productId: string; productName: string; className: string; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const button = "press flex items-center justify-center gap-1.5 text-center font-label-md uppercase cursor-pointer";
  const call = `${button} border border-[#8B1A1A] text-[#8B1A1A]`;
  const chat = `${button} border border-[#0F7A3E] text-[#0F7A3E]`;
  // wa.me wants the number as digits only
  const whatsapp = `https://wa.me/${SITE.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello, I would like a quote for ${productName}.`)}`;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    setError("");
    try {
      const res = await fetch(`${BACKEND_URL}/api/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, productId }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message);
      setState("sent");
      track("generate_lead", { lead_source: "quote", item_id: productId });
    } catch (err) {
      setError((err as Error).message || "Could not send your request. Please try again.");
      setState("idle");
      track("form_error", { form_name: "quote", reason: "request_failed" });
    }
  };

  return (
    <>
      <div className={compact ? "flex flex-1 gap-1.5" : "grid w-full grid-cols-2 gap-1.5"}>
        <button type="button" onClick={() => dialog.current?.showModal()} className={`${button} bg-[#8B1A1A] text-white hover:bg-[#6B1414] ${compact ? "order-last flex-1" : "col-span-2"} ${className}`}>
          Get a Quote
        </button>
        <a href={PHONE_HREF} aria-label="Call us" className={`${call} ${compact ? "w-11" : ""} ${className}`}>
          <span className="material-symbols-outlined text-sm" aria-hidden="true">call</span>
          {!compact && "Call"}
        </a>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp us" className={`${chat} ${compact ? "w-11" : ""} ${className}`}>
          <span className="material-symbols-outlined text-sm" aria-hidden="true">chat</span>
          {!compact && "WhatsApp"}
        </a>
      </div>

      <dialog ref={dialog} aria-label={`Quote for ${productName}`} className="m-auto w-[min(92vw,24rem)] rounded-xl p-5 bg-surface text-on-surface backdrop:bg-black/50">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-headline-md text-lg">Get a Quote</h2>
            <p className="text-xs text-on-surface-variant">{productName}</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="material-symbols-outlined cursor-pointer">close</button>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <a href={PHONE_HREF} className={`${call} py-3 rounded-sm text-xs tracking-widest`}>
            <span className="material-symbols-outlined text-sm" aria-hidden="true">call</span>
            Call
          </a>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${chat} py-3 rounded-sm text-xs tracking-widest`}>
            <span className="material-symbols-outlined text-sm" aria-hidden="true">chat</span>
            WhatsApp
          </a>
        </div>

        {state === "sent" ? (
          <p role="status" className="text-sm">Thank you. We have your number and will call you with the quote.</p>
        ) : (
          <form data-track-form="quote" onSubmit={submit} className="space-y-3">
            <input name="name" required maxLength={80} autoComplete="name" placeholder="Your name *" aria-label="Your name" className={inputCls} />
            <input name="phone" type="tel" required maxLength={20} autoComplete="tel" placeholder="Phone / WhatsApp number *" aria-label="Phone number" className={inputCls} />
            <textarea name="message" rows={3} maxLength={500} placeholder="Colour, size, wedding date…" aria-label="Message" className={inputCls} />
            {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
            <button type="submit" disabled={state === "sending"} className={`${button} w-full py-3 rounded-sm bg-[#8B1A1A] text-white text-xs tracking-widest disabled:opacity-60`}>
              {state === "sending" ? "Sending…" : "Send Request"}
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
