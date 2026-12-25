import { SITE } from "./site";

/** Every answer comes from the shop's published policies. Update both together. */
export const FAQS = [
  {
    question: "Where is Sanskriti Sarees Mill located?",
    answer: `Sanskriti Sarees Mill is at ${SITE.street}, ${SITE.city} ${SITE.postalCode}, India. You can visit the shop or order online.`,
  },
  {
    question: "Do you deliver across India?",
    answer:
      "Yes. We deliver to serviceable PIN codes across India. Orders are usually packed in 1 to 3 business days. After dispatch, delivery takes about 2 to 4 business days in Delhi-NCR, 3 to 5 in metro cities and 4 to 7 in the rest of India.",
  },
  {
    question: "Is delivery free?",
    answer: "No. Courier charges are paid by the customer and are separate from the product price.",
  },
  {
    question: "Do you ship outside India?",
    answer: "No. We currently deliver only within India.",
  },
  {
    question: "Is Cash on Delivery available?",
    answer:
      "No. All orders are prepaid. You can pay securely by UPI, credit or debit card, or net banking through Razorpay.",
  },
  {
    question: "Are the sarees stitched, and is a blouse piece included?",
    answer:
      "Our sarees come unstitched with an unstitched blouse piece. We do not provide stitching, fall or picot services.",
  },
  {
    question: "Can I return a saree if I change my mind?",
    answer:
      "We do not normally accept change-of-mind returns. The shop owner may approve an exception, and the customer then pays for return shipping.",
  },
  {
    question: "What if my order arrives damaged, defective or incorrect?",
    answer: `Email ${SITE.email} with your order number, clear photos or video of the problem and a photo of the courier label, ideally within 48 hours of delivery. Once verified, we offer a replacement or a full refund, and you do not pay for the return shipping.`,
  },
  {
    question: "Can I cancel my order?",
    answer:
      "Yes, at any time before dispatch. Email us your order number and we will refund the full amount to your original payment method. Orders cannot be cancelled after dispatch.",
  },
  {
    question: "How long do refunds take?",
    answer:
      "Once we start an approved refund, it usually reaches your original payment method within 5 to 10 business days, depending on your bank.",
  },
];
