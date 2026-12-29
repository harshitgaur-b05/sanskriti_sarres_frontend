"use client";

import React, { useRef } from "react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { whatsappHref } from "@/lib/site";
import { track } from "@/lib/analytics";

const inputCls = "w-full border border-outline-variant rounded-md bg-white px-3 py-2.5 text-sm text-on-surface";

/** On a gift piece: ask how many and by when, then carry the answers into a WhatsApp chat. */
export default function GiftEnquiry({ productId, productName, productUrl, className }: { productId: string; productName: string; productUrl: string; className: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const neededBy = new Date(`${fields.get("neededBy")}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    const message = `Hello, I would like to enquire about ${productName}.\nPieces: ${fields.get("quantity")}\nNeeded by: ${neededBy}\n${productUrl}`;
    track("generate_lead", { lead_source: "bulk_gifting", item_id: productId });
    track("whatsapp_click", { page_path: window.location.pathname });
    window.open(whatsappHref(message), "_blank", "noopener,noreferrer");
    dialog.current?.close();
  };

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        <WhatsAppIcon className="w-4 h-4" />
        Enquire on WhatsApp
      </button>

      <dialog ref={dialog} aria-label={`Enquire about ${productName}`} className="m-auto w-[min(92vw,24rem)] rounded-xl p-5 bg-surface text-on-surface backdrop:bg-black/50">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-headline-md text-lg">Gifting enquiry</h2>
            <p className="text-xs text-on-surface-variant">{productName}</p>
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="material-symbols-outlined cursor-pointer">close</button>
        </div>

        <form data-track-form="bulk_gifting" onSubmit={submit} className="space-y-3">
          <label className="block text-xs font-semibold">
            How many pieces? *
            <input name="quantity" type="number" inputMode="numeric" required min={1} max={10000} step={1} className={`${inputCls} mt-1 font-normal`} />
          </label>
          <label className="block text-xs font-semibold">
            When do you need them? *
            {/* en-CA writes a date as YYYY-MM-DD, in the shopper's own time zone */}
            <input name="neededBy" type="date" required min={new Date().toLocaleDateString("en-CA")} className={`${inputCls} mt-1 font-normal`} />
          </label>
          <button type="submit" className="press flex w-full items-center justify-center gap-2 py-3 rounded-sm bg-[#0F7A3E] text-white font-label-md text-xs uppercase tracking-widest cursor-pointer">
            <WhatsAppIcon className="w-4 h-4" />
            Proceed to WhatsApp
          </button>
        </form>
      </dialog>
    </>
  );
}
