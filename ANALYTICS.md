# Analytics (GA4)

- Code: `src/lib/analytics.ts`. Nothing else calls gtag. The tag itself is in `<head>` in `src/app/layout.tsx`.
- ID: `NEXT_PUBLIC_GA_ID`, or `G-NGXKNPQGRB` if unset.
- Live builds send data. `npm run dev` and Vercel previews only print `[analytics]` lines in the browser console (turn on "Verbose" to see them). `/admin` is not tracked.

| Event | Fires when |
| --- | --- |
| page_view | Sent by GA4 itself, also on client-side navigation |
| view_item_list, search | Product list opens or the search words change |
| select_item | A product card is opened |
| view_item | A product page opens |
| add_to_cart, remove_from_cart | The bag changes |
| view_cart | The bag drawer opens |
| begin_checkout | Checkout opens with items |
| add_payment_info | The Razorpay window opens |
| purchase | Payment is verified, once per order number |
| payment_failure | Payment is declined or cannot be verified |
| generate_lead | A quote or bulk gifting request is sent |
| button_click | Any button on the store is clicked |
| form_begin, form_attempt, form_error | A quote, bulk gifting, checkout or contact form is started, submitted or fails |
| call_click, whatsapp_click, email_click | Any such link is clicked |

**Add a form:** give it `data-track-form="name"` and add the name to `FormName`.

**Add an event:** add it to `Events` in `analytics.ts`, then call `track("name", {...})`. Never send names, emails, phones or addresses.

**In GA4:** mark `purchase` and `generate_lead` as key events. Keep "Enhanced measurement > Page changes based on browser history events" on. Register `button_text`, `form_name`, `reason` and `lead_source` as custom dimensions to report on them.
