"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { countEvent, track, type FormName } from "@/lib/analytics";

/** Text of a button without its icon names, which are words in the icon font. */
function label(button: Element) {
  const aria = button.getAttribute("aria-label");
  if (aria) return aria;
  const copy = button.cloneNode(true) as Element;
  copy.querySelectorAll(".material-symbols-outlined, svg").forEach((icon) => icon.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim() || button.textContent?.trim() || "unnamed";
}

/**
 * Tracks every button, every call, WhatsApp and email link, and every form marked
 * with data-track-form, including ones added later.
 */
export default function ClickTracking() {
  const pathname = usePathname();
  const counted = useRef("");

  // Google Analytics counts page views itself; this counts them for the admin panel
  useEffect(() => {
    if (counted.current === pathname) return;
    counted.current = pathname;
    countEvent("page_view");
  }, [pathname]);

  useEffect(() => {
    const started = new WeakSet<Element>();
    const formName = (e: Event) =>
      (e.target as Element).closest?.("form[data-track-form]")?.getAttribute("data-track-form") as FormName | undefined;

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.("a, button");
      if (!el) return;
      const page_path = window.location.pathname;
      if (el.tagName === "BUTTON") return track("button_click", { button_text: label(el).slice(0, 100), page_path });
      const href = el.getAttribute("href") ?? "";
      // The link itself is not sent: it holds a phone number or email address.
      if (href.startsWith("tel:")) track("call_click", { page_path });
      else if (href.startsWith("https://wa.me/")) track("whatsapp_click", { page_path });
      else if (href.startsWith("mailto:")) track("email_click", { page_path });
    };

    // Field values are never read.
    const onFocus = (e: FocusEvent) => {
      const name = formName(e);
      const form = (e.target as Element).closest?.("form");
      if (!name || !form || started.has(form) || !(e.target as Element).matches("input, select, textarea")) return;
      started.add(form);
      track("form_begin", { form_name: name });
    };
    const onSubmit = (e: Event) => {
      const name = formName(e);
      if (name) track("form_attempt", { form_name: name });
    };
    // The browser fires "invalid" once per bad field. Count one per attempt.
    let reported = false;
    const onInvalid = (e: Event) => {
      const name = formName(e);
      if (!name || reported) return;
      reported = true;
      setTimeout(() => (reported = false));
      track("form_error", { form_name: name, reason: "invalid_field" });
    };

    const listeners = [["click", onClick], ["focusin", onFocus], ["submit", onSubmit], ["invalid", onInvalid]] as const;
    listeners.forEach(([type, fn]) => document.addEventListener(type, fn as EventListener, true));
    return () => listeners.forEach(([type, fn]) => document.removeEventListener(type, fn as EventListener, true));
  }, []);
  return null;
}
