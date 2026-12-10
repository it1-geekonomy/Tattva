import CtaBanner from "../../../shared/components/CtaBanner/CtaBanner";

export default function CTASection() {
  return (
    <section className="w-full bg-[#FFFFFF] pt-12 lg:pt-24">
      <div className="w-full px-3 lg:px-[6.25vw]">
        <CtaBanner
          heading="Have a Space in Mind?"
          description="Every great space begins with an idea. Let’s discuss your vision and explore how we can bring it to life."
          cta={{ label: "Start Your Project", href: "/contact-us" }}
        />
      </div>
    </section>
  );
}