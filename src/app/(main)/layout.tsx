import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/lib/CartContext";
import CartDrawer from "@/components/CartDrawer";
import ClickTracking from "@/components/ClickTracking";
import JsonLd from "@/components/JsonLd";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { storeSchema } from "@/lib/structuredData";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <Navbar />
      <CartDrawer />
      <ClickTracking />
      <main className="flex-1 flex flex-col pt-20">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <JsonLd data={storeSchema} />
    </CartProvider>
  );
}
