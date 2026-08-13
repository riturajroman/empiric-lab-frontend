import { Wrench } from "lucide-react";
import HashScrollLink from "@/components/ui/HashScrollLink";

/** Shown when `GET /home` is unreachable so CMS sections cannot render. */
export default function SiteMaintenance({
  title = "We'll be right back",
  message = "Our homepage content is temporarily unavailable. Please try again in a few minutes.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <section className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-24">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <span className="mb-5 inline-flex size-14 items-center justify-center rounded-2xl bg-primary-700/10 text-primary-700">
          <Wrench className="size-7" strokeWidth={2} />
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">{message}</p>
        <p className="mt-6 text-sm text-slate-500">
          Need help now?{" "}
          <HashScrollLink href="/contact-us" className="font-semibold text-primary-700 underline-offset-2 hover:underline">
            Contact us
          </HashScrollLink>
        </p>
      </div>
    </section>
  );
}
