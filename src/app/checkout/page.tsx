import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import ContactBar from "@/components/home/ContactBar";
import CheckoutClient from "@/components/checkout/CheckoutClient";

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#F5F7FB]">
        <CheckoutClient />
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}
