import SectionIntro from "@/shared/components/SectionIntro/SectionIntro";
import { SERVICES_INTRO } from "@/domains/services/constants/services";

export default function ServicesIntroSection() {
  return (
    <section className="w-full bg-[#FFFFFF] pt-12 lg:pt-24">
      <div className="w-full px-3 lg:px-[6.25vw]">
        <SectionIntro {...SERVICES_INTRO} centerOnMobile descriptionLeft />
      </div>
    </section>
  );
}
