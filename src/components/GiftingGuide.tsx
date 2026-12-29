import Link from "next/link";
import { GIFTING_FAQS, giftSummary } from "@/lib/gifting";
import type { CatalogProduct } from "@/lib/catalog";

/** Plain text answers under the gifts, for shoppers and for search and AI engines. */
export default function GiftingGuide({ gifts }: { gifts: CatalogProduct[] }) {
  return (
    <section className="max-w-3xl w-full mx-auto px-margin-mobile pb-16 space-y-8">
      <div>
        <h2 className="font-headline-md text-xl md:text-2xl text-on-surface mb-3">Saree gifting from Shahdara, Delhi</h2>
        <p className="text-sm md:text-base text-on-surface-variant leading-relaxed">{giftSummary(gifts)}</p>
        <p className="mt-3 text-sm text-on-surface-variant">
          See also <Link href="/products" className="underline text-primary">all sarees and lehengas</Link>, our{" "}
          <Link href="/shipping-policy" className="underline text-primary">shipping policy</Link> and how to{" "}
          <Link href="/contact" className="underline text-primary">visit the shop</Link>.
        </p>
      </div>
      <div>
        <h2 className="font-headline-md text-xl md:text-2xl text-on-surface mb-3">Gifting questions</h2>
        {GIFTING_FAQS.map((f) => (
          <details key={f.question} className="border-b border-outline-variant/40 py-3">
            <summary className="cursor-pointer text-sm md:text-base font-semibold text-on-surface">{f.question}</summary>
            <p className="mt-2 text-sm text-on-surface-variant leading-relaxed">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
