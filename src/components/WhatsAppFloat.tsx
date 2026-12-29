"use client";

import { usePathname } from "next/navigation";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { whatsappHref } from "@/lib/site";

/** The chat button in the bottom right corner of every shop page. */
export default function WhatsAppFloat() {
  // On a phone, a product page has a buy bar along the bottom to stay clear of.
  const aboveBuyBar = usePathname().startsWith("/products/");
  return (
    <a
      href={whatsappHref("Hello, I have a question about your sarees.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`press fixed right-4 md:right-6 md:bottom-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ${aboveBuyBar ? "bottom-36" : "bottom-4"}`}
    >
      <WhatsAppIcon className="h-8 w-8" />
    </a>
  );
}
