import type { ReactNode } from "react";
import ContactBar from "@/components/home/ContactBar";
import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="allow-select flex-1 bg-[#F8F9FB]">
        <section className="border-b border-[#E8EEF5] bg-white">
          <div className="container py-8 sm:py-10 lg:py-12">
            <Breadcrumbs
              items={[
                { id: "home", label: "Home", href: "/", isHome: true },
                { id: "policy", label: title },
              ]}
            />
            <h1 className="mt-5 font-heading text-[28px] leading-tight font-bold tracking-tight text-[#0B1B33] sm:text-4xl lg:text-[42px]">
              {title}
            </h1>
          </div>
        </section>

        <div className="relative overflow-hidden py-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-20 size-72 rounded-full bg-[#FFE4D6]/70 blur-3xl sm:size-96"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -left-24 size-80 rounded-full bg-[#FFD8C8]/60 blur-3xl sm:size-112"
          />
          <div className="container relative">
            <article className="space-y-8 rounded-2xl border border-[#EEF2F7] bg-white px-6 py-10 text-base leading-7 text-slate-700 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:px-10 lg:px-12">
              {children}
            </article>
          </div>
        </div>
      </main>
      <Footer />
      <ContactBar />
    </>
  );
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-heading text-lg font-bold text-[#0B1B33]">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
