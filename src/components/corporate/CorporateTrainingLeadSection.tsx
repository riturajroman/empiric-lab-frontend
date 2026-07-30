import CorporateTrainingEnquiryForm from "./CorporateTrainingEnquiryForm";

/** Full-width corporate training enquiry with a stronger visual frame. */
export default function CorporateTrainingLeadSection() {
  return (
    <section id="drop-query" className="scroll-mt-24 py-12 sm:py-14 lg:py-16">
      <div className="container">
        <div
          className="relative overflow-hidden rounded-[22px] border border-[#D7E4F4] px-4 py-8 sm:rounded-3xl sm:px-7 sm:py-10 lg:px-10 lg:py-11"
          style={{
            background:
              "radial-gradient(ellipse 90% 80% at 0% 0%, rgba(29,89,171,0.08) 0%, transparent 55%), radial-gradient(ellipse 70% 60% at 100% 100%, rgba(254,100,49,0.07) 0%, transparent 50%), linear-gradient(180deg, #FFFFFF 0%, #F7FAFD 100%)",
          }}
        >
          <div
            className="pointer-events-none absolute top-0 left-0 h-1 w-full bg-linear-to-r from-primary-700 via-[#FE6431] to-primary-700"
            aria-hidden
          />
          <CorporateTrainingEnquiryForm />
        </div>
      </div>
    </section>
  );
}
