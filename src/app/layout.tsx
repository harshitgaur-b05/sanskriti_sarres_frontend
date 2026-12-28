import type { Metadata } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { ANALYTICS_LIVE, GA_ID } from "@/lib/analytics";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sanskriti Sarees Mill | Traditional & Bridal Sarees",
    template: "%s | Sanskriti Sarees Mill",
  },
  description:
    "Sanskriti Sarees Mill is a local saree retail shop based in Shahdara, Delhi. Discover curated traditional sarees, bridal collections, and ethnic drapes.",
  keywords: [
    "Sanskriti Sarees Mill",
    "Sarees Delhi",
    "Shahdara Saree Shop",
    "Silk Sarees",
    "Bridal Sarees",
    "Indian Ethnic Wear",
    "Unstitched Sarees",
  ],
  openGraph: {
    title: "Sanskriti Sarees Mill | Shahdara, Delhi",
    description:
      "Local saree retail shop based in Shahdara, Delhi offering curated traditional and bridal sarees.",
    url: SITE_URL,
    siteName: "Sanskriti Sarees Mill",
    images: [
      {
        url: "/logo_sanskriti.webp",
        width: 1284,
        height: 1225,
        alt: "Sanskriti Sarees Mill Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sanskriti Sarees Mill",
    description:
      "Local saree retail shop based in Shahdara, Delhi offering curated traditional and bridal sarees.",
    images: ["/logo_sanskriti.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable} h-full antialiased`}>
      <head>
        {/* Google tag (gtag.js). Page views, including client-side navigation, are sent by GA4 itself. */}
        {ANALYTICS_LIVE && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  if (location.pathname.indexOf('/admin') === 0) window['ga-disable-${GA_ID}'] = true;
                  gtag('js', new Date());
                  gtag('config', '${GA_ID}');
                `,
              }}
            />
          </>
        )}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block&icon_names=add,add_photo_alternate,arrow_downward,arrow_forward,arrow_upward,auto_awesome,call,chat,check,check_circle,close,cloud_upload,dashboard,database,delete,delete_sweep,desktop_windows,directions,expand_more,favorite,favorite_border,find_in_page,group,inbox,info,local_shipping,logout,mail,mark_email_read,menu,open_in_new,pending,person_search,receipt_long,refresh,save,search,search_off,shopping_bag,smartphone,store,storefront,support_agent,tune,upload_file,verified,view_carousel,view_list,volume_off,volume_up"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col font-body-md bg-background text-on-background">
        {children}
      </body>
    </html>
  );
}
