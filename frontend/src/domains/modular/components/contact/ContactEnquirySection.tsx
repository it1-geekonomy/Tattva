import ContactInfoPanel from "@/domains/modular/components/contact/ContactInfoPanel";
import EnquiryForm from "@/domains/modular/components/contact/EnquiryForm";

export default function ContactEnquirySection() {
  return (
    <section className="w-full bg-[#F5F2EF] pt-8 lg:pt-28">
      <div className="grid w-full grid-cols-1 gap-8 px-3 pb-10 lg:grid-cols-12 lg:gap-x-12 lg:px-[6.25vw] 2xl:grid-cols-[13fr_17fr] 2xl:items-start 2xl:gap-x-21 lg:pb-28">
        <div className="min-w-0 lg:col-span-5 2xl:col-span-1">
          <ContactInfoPanel />
        </div>
        {/* Below 1024px the form comes first; side by side (info left) from 1024px.
            1024–1535px: 5/7 columns so the form has room for 2 fields per row.
            From 1536px: Figma ratio at 1920 – info 693 / gap 85 / form 901 (13fr : 17fr).
            1024–1535px: both columns stretch so their bottoms line up; from 1536px each
            column keeps its own height, exactly as in Figma. */}
        <div className="order-first min-w-0 lg:order-none lg:col-span-7 2xl:col-span-1">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
