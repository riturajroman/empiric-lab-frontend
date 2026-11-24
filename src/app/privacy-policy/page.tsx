import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage, PolicySection } from "@/components/privacy/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Empiric Management Solutions",
  description:
    "How Empiric Management Solutions handles personal data and how to exercise your privacy rights under India's Digital Personal Data Protection Act.",
};

const linkStyle = "font-semibold text-primary-700 underline underline-offset-2";

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy Policy">
      <p>
        Empiric Management Solutions (EMS) operates empiriclab.in and handles the
        personal data described in this notice. This notice explains what we
        collect, how we use it and how you can exercise your rights under
        India&apos;s Digital Personal Data Protection Act, 2023 (DPDP Act), and
        applicable rules.
      </p>

      <PolicySection title="Personal data we collect and why">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Accounts and sign-in.</strong> We use your name, email
            address, phone number where provided, login credentials, verification
            information and session identifiers to create, verify and secure
            your account.
          </li>
          <li>
            <strong>Courses and purchases.</strong> We use contact, billing,
            booking and transaction details to process orders and refunds,
            provide enrollment and course access, and send receipts and service
            updates. Practice exam progress and results can be saved in your
            browser so you can resume or review them.
          </li>
          <li>
            <strong>Enquiries, events and downloads.</strong> We use your name,
            contact details, organisation or role if provided, and information
            in your submission to respond, deliver the requested resource or
            offer, register you for an event, and send related updates.
          </li>
          <li>
            <strong>Careers and placements.</strong> We use your contact
            details, résumé, education and work history, and other application
            details to assess and follow up on your application.
          </li>
          <li>
            <strong>Website operation and measurement.</strong> Technical
            information such as your IP address, browser information and
            session identifiers helps operate and protect the site. With your
            permission, optional tags may use cookie identifiers and information
            about site visits and interactions to measure site usage and
            marketing performance.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Sharing personal data">
        <p>
          We use service providers to support the activities above, including
          Amazon Web Services for hosting, storage and transactional email, Zoho
          CRM for managing enquiries and submissions where the integration is
          enabled, and Razorpay for payment processing. When you use Razorpay
          checkout, the payment provider collects your payment details and
          returns transaction information so we can confirm and manage your
          order. We may also disclose information when required by law.
        </p>
      </PolicySection>

      <PolicySection title="Retention">
        <p>
          We keep personal data as needed for the purpose described above, or
          for a longer period where the law requires it. Browser storage is
          described in the <Link href="/cookie-policy" className={linkStyle}>Cookie Policy</Link>.
        </p>
      </PolicySection>

      <PolicySection title="Your rights and how to contact us">
        <p>
          Subject to applicable law, you can request information about your
          personal data and its processing, including sharing, ask us to
          correct, complete, update or erase it, and nominate someone to
          exercise your rights in the event of death or incapacity.
          You can also raise a privacy grievance or withdraw consent where
          we rely on it.
        </p>
        <p>
          To make a request, email{" "}
          <a href="mailto:info@empiriclab.in?subject=Privacy%20request" className={linkStyle}>
            info@empiriclab.in
          </a>{" "}
          with a brief description and the email address associated with your
          account or submission. We may need to verify your identity. Withdrawing
          consent applies to future processing based on that consent and may
          affect the service for which you provided it.
        </p>
        <p>
          To change your optional cookie choice, open Cookie Settings in the
          footer or on the <Link href="/cookie-policy" className={linkStyle}>Cookie Policy</Link>.
          Account holders can manage promotional email preferences in their
          account settings.
        </p>
        <p>
          If your privacy grievance is unresolved after using our grievance
          process, you may raise it with the Data Protection Board of India
          through its official complaint channel when available, subject to the
          applicable procedure.
        </p>
      </PolicySection>

      <PolicySection title="Age eligibility">
        <p>
          Our services are for people aged 18 or older, as stated in our{" "}
          <Link href="/terms-conditions" className={linkStyle}>Terms and Conditions</Link>.
          If you believe a child has provided personal data to us, contact us
          using the email address above.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
