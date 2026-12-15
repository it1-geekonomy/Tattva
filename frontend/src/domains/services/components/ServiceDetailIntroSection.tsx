import SectionIntro from "@/shared/components/SectionIntro/SectionIntro";
import type { ServiceDetail } from "@/domains/services/constants/services";

export default function ServiceDetailIntroSection({ service }: { service: ServiceDetail }) {
  return (
    <section className="w-full bg-[#FFFFFF] pt-6 lg:pt-24">
      <div className="w-full px-3 lg:px-[6.25vw]">
        <SectionIntro heading={service.title} description={service.intro} divider centerOnMobile descriptionLeft />
      </div>
    </section>
  );
}
