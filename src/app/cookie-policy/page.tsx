import type { Metadata } from "next";
import Link from "next/link";
import { CookieSettingsButton } from "@/components/privacy/CookieConsent";
import { PolicyPage, PolicySection } from "@/components/privacy/PolicyPage";

export const metadata: Metadata = {
  title: "Cookie Policy | Empiric Management Solutions",
  description:
    "How Empiric Management Solutions uses cookies and browser storage, and how to manage your choices.",
};

export default function CookiePolicyPage() {
  return (
    <PolicyPage title="Cookie Policy">
      <p>
        Empiric Management Solutions uses cookies and similar browser storage on
        empiriclab.in. Cookies are small files a website can store in your browser.
        Local storage lets the site remember information on the same browser.
      </p>

      <PolicySection title="Essential cookies and browser storage">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Sign-in.</strong> The <code>refreshToken</code> cookie
            keeps your session working for up to 30 days. Browser storage holds
            the access token used for your current session.
          </li>
          <li>
            <strong>Checkout and learning.</strong> Browser storage remembers
            the cart, claimed coupon and practice exam progress and results so
            those features work when you use them. Razorpay checkout may use
            its own storage when you open the payment window.
          </li>
          <li>
            <strong>Cookie choice.</strong> The site saves your preference in
            local storage on this browser until you change it, clear site data
            or are asked to choose again after an update.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Optional measurement cookies">
        <p>
          If you choose to allow optional cookies, Google Tag Manager may load
          tags to measure visits, site interactions and marketing performance.
          The cookies used and how long they last depend on the tags enabled
          at the time. Essential only keeps these tags off and allows you to
          keep browsing and using site features.
        </p>
      </PolicySection>

      <PolicySection title="External media">
        <p>
          When you choose to load an external podcast player, the provider
          may receive connection information and use its own cookies or browser
          storage under its privacy policy. The site asks before loading each
          external player.
        </p>
      </PolicySection>

      <PolicySection title="Managing your choices">
        <p>
          Use Cookie Settings here or in the footer to allow or withdraw
          optional cookies at any time. You can use your browser settings to
          remove cookies and other site data. Clearing site data can sign you
          out or erase saved practice progress and your cookie choice.
        </p>
        <CookieSettingsButton className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-primary-700 bg-primary-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700" />
        <p>
          For more on personal data and your rights, see our{" "}
          <Link href="/privacy-policy" className="font-semibold text-primary-700 underline underline-offset-2">
            Privacy Policy
          </Link>.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
