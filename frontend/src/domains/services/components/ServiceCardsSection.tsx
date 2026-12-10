import ServiceCardGrid from "@/shared/components/ServiceCard/ServiceCardGrid";
import { SERVICE_CARDS, SERVICE_CARDS_CTA } from "@/domains/services/constants/services";

export default function ServiceCardsSection() {
  return (
    <section className="w-full bg-[#FFFFFF] pt-10 lg:pt-24">
      <div className="w-full px-3 lg:px-[6.25vw]">
        <ServiceCardGrid services={SERVICE_CARDS} ctaLabel={SERVICE_CARDS_CTA} />
      </div>
    </section>
  );
}
