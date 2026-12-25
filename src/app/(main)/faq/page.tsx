import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { FAQS } from "@/lib/faqs";
import { breadcrumbSchema, faqSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers about delivery, payment, blouse pieces, returns, refunds and visiting Sanskriti Sarees Mill in Shahdara, Delhi.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <div className="max-w-3xl w-full mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-20">
      <h1 className="font-headline-lg text-3xl md:text-4xl text-on-surface mb-10">Frequently Asked Questions</h1>
      <div className="divide-y divide-outline-variant/40 border-y border-outline-variant/40">
        {FAQS.map((faq) => (
          <section key={faq.question} className="py-6">
            <h2 className="font-headline-md text-lg md:text-xl text-on-surface mb-2">{faq.question}</h2>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">{faq.answer}</p>
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-on-surface-variant">
        Read the full <Link href="/shipping-policy" className="text-primary underline">Shipping Policy</Link> and{" "}
        <Link href="/refund-policy" className="text-primary underline">Returns &amp; Refunds Policy</Link>.
      </p>
      <JsonLd data={faqSchema(FAQS)} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])} />
    </div>
  );
}
