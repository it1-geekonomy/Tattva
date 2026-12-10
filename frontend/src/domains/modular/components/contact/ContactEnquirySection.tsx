import ContactInfoPanel from "@/domains/modular/components/contact/ContactInfoPanel";
import EnquiryForm from "@/domains/modular/components/contact/EnquiryForm";

export default function ContactEnquirySection() {
  return (
    <section className="w-full bg-[#F5F2EF] pt-16 lg:pt-28">
      <div className="grid w-full grid-cols-1 gap-12 px-3 pb-16 lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:px-[6.25vw] lg:pb-28">
        <div className="lg:col-span-5">
          <ContactInfoPanel />
        </div>
        {/* Below 1024px the form comes first; side by side (info left) from 1024px. */}
        <div className="order-first lg:order-none lg:col-span-7">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
