"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-margin-mobile py-24">
      <h1 className="font-headline-md text-2xl md:text-3xl text-on-surface mb-3">We couldn&apos;t load this page</h1>
      <p className="text-sm text-on-surface-variant mb-8">Please check your connection and try again.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => retry()} className="press px-8 py-3.5 bg-[#8B1A1A] text-white text-xs font-semibold uppercase tracking-widest cursor-pointer">
          Try Again
        </button>
        <Link href="/products" className="press px-8 py-3.5 border border-on-surface text-on-surface text-xs font-semibold uppercase tracking-widest">
          View All Products
        </Link>
      </div>
    </div>
  );
}
