/** Static Razorpay (India) payment badges — crisp inline SVGs only. */

function BadgeShell({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex h-8 min-w-13 items-center justify-center rounded border border-slate-200 bg-white px-1.5 sm:h-9 sm:min-w-14.5"
    >
      {children}
    </span>
  );
}

function VisaIcon() {
  return (
    <svg viewBox="0 0 48 16" className="h-3.5 w-10.5" aria-hidden>
      <path
        fill="#1A1F71"
        d="M19.5 1.2h-3.2l-2 13.6h3.2l2-13.6zm13.3 8.8l1.7-4.6.9 4.6h-2.6zm3.5 4.8h3l-2.6-13.6h-2.8c-.6 0-1.1.3-1.3.9l-4.7 12.7h3.3l.7-1.8h4l.4 1.8zm-8.2-4.4c0-3.5-4.8-3.7-4.8-5.3 0-.5.5-.9 1.5-.9 1.3 0 2.4.3 2.4.3l.4-2.7s-1.3-.5-3.2-.5c-3.4 0-5.8 1.8-5.8 4.4 0 1.9 1.7 3 3 3.6 1.3.7 1.8 1.1 1.8 1.7 0 .9-1.1 1.3-2.1 1.3-1.4 0-2.2-.4-2.2-.4l-.4 2.8s1.3.6 3.4.6c3.6 0 5.9-1.8 5.9-4.6l.1-.3zM11.6 1.2L8.5 9.5l-.3-1.7C7.6 5.3 5.7 2.8 3.5 1.6l2.8 13.2h3.4L15 1.2h-3.4z"
      />
      <path fill="#F9A51A" d="M3.5 1.2H.4L0 1.5C2.5 2.1 4.1 3.7 4.8 5.7l.9 4.3.1-.2L8.2 1.2H5.4z" />
    </svg>
  );
}

function MastercardIcon() {
  return (
    <svg viewBox="0 0 40 24" className="h-5 w-8.5" aria-hidden>
      <circle cx="15" cy="12" r="9" fill="#EB001B" />
      <circle cx="25" cy="12" r="9" fill="#F79E1B" />
      <path fill="#FF5F00" d="M20 5.4a9 9 0 0 1 0 13.2 9 9 0 0 1 0-13.2z" />
    </svg>
  );
}

function RuPayIcon() {
  return (
    <svg viewBox="0 0 64 24" className="h-4 w-13" aria-hidden>
      <text x="2" y="16" fill="#097B3E" fontFamily="Arial,Helvetica,sans-serif" fontSize="13" fontWeight="700">
        RuPay
      </text>
      <path d="M54 5c3 2.2 4.2 5.5 4.2 7.2 0 2.8-2 5-4.5 5" fill="none" stroke="#E87722" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M52 5c2.6 2.2 3.6 5.2 3.6 6.8 0 2.5-1.7 4.5-3.8 4.5" fill="none" stroke="#097B3E" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function UpiIcon() {
  return (
    <svg viewBox="0 0 52 24" className="h-4 w-11" aria-hidden>
      <path fill="#097B3E" d="M6 4h5l8 16h-5.2L6 4z" />
      <path fill="#E87722" d="M18 4h5.2L15 20H9.8L18 4z" />
      <text x="28" y="16.5" fill="#1A237E" fontFamily="Arial,Helvetica,sans-serif" fontSize="12" fontWeight="700">
        UPI
      </text>
    </svg>
  );
}

const METHODS = [
  { id: "visa", label: "Visa", Icon: VisaIcon },
  { id: "mastercard", label: "Mastercard", Icon: MastercardIcon },
  { id: "rupay", label: "RuPay", Icon: RuPayIcon },
  { id: "upi", label: "UPI", Icon: UpiIcon },
] as const;

export default function FooterPaymentStrip({
  copyright = "© 2026 Empiric Management Solutions. All rights reserved.",
}: {
  copyright?: string;
}) {
  return (
    <div className="relative border-t border-slate-200/80 bg-white">
      <div className="container flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:py-5">
        <p className="text-sm text-slate-500">
          {copyright} | Design &amp; Developed by{" "}
          <a
            href="https://bhavyawebtech.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-700 transition hover:text-secondary-700 hover:underline"
          >
            BWT
          </a>
        </p>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="text-sm font-bold text-[#0B1B33]">We accept</span>
          <div className="flex flex-wrap items-center gap-2">
            {METHODS.map(({ id, label, Icon }) => (
              <BadgeShell key={id} label={label}>
                <Icon />
              </BadgeShell>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
