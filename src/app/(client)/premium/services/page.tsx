import Banner from "@/shared/components/Bannersection";
import { FaqSection, MeaningfulCtaSection } from "@/domains/home";
import { SERVICES_BANNER } from "@/domains/services/constants/services";
import ServicesIntroSection from "@/domains/services/components/ServicesIntroSection";
import ServiceCardsSection from "@/domains/services/components/ServiceCardsSection";
import ProcessSection from "@/domains/services/components/ProcessSection";

export default function PremiumServicesPage() {
  return (
    <main className="w-full">
      <Banner image={SERVICES_BANNER.image} content={SERVICES_BANNER.content} />
      <ServicesIntroSection />
      <ServiceCardsSection />
      <ProcessSection />
      <FaqSection />
      <MeaningfulCtaSection />
    </main>
  );
}