"use client";

import { PRODUCT_TYPES, WEDDING_EVENTS } from "@/lib/productTags";

interface Props {
  productType: string;
  weddingEvents: string[];
  onTypeChange: (type: string) => void;
  onEventsChange: (events: string[]) => void;
}

const labelCls = "block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2";

/** Product type and the optional wedding events, used when adding and editing a product. */
export default function ProductTagsFields({ productType, weddingEvents, onTypeChange, onEventsChange }: Props) {
  const types = PRODUCT_TYPES.includes(productType) ? PRODUCT_TYPES : [...PRODUCT_TYPES, productType];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <label>
        <span className={labelCls}>Product Type</span>
        <select
          value={productType}
          onChange={(e) => onTypeChange(e.target.value)}
          className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
        >
          {types.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className={labelCls}>
          Wedding Event <span className="text-neutral-500 normal-case text-[10px]">optional, choose any</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {WEDDING_EVENTS.map((event) => {
            const active = weddingEvents.includes(event);
            return (
              <button
                key={event}
                type="button"
                aria-pressed={active}
                onClick={() => onEventsChange(active ? weddingEvents.filter((v) => v !== event) : [...weddingEvents, event])}
                className={`px-3 py-2 rounded-full text-xs border transition-colors ${
                  active ? "border-amber-500 text-amber-200 bg-amber-950/40" : "border-neutral-700 text-neutral-400 hover:border-neutral-500"
                }`}
              >
                {event}
              </button>
            );
          })}
        </div>
        <p className="text-[10px] text-neutral-500 mt-2">Shows this product under the matching wedding card on the homepage.</p>
      </fieldset>
    </div>
  );
}
