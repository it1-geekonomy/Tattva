import ContentBlock from "@/shared/components/ContentBlock/ContentBlock";
import ArrowCtaButton from "@/shared/components/ArrowCtaButton/ArrowCtaButton";
import type { ServiceDetail } from "@/domains/services/constants/services";

export default function ServiceDetailContentSection({ service }: { service: ServiceDetail }) {
  return (
    <section className="w-full bg-[#FFFFFF] pt-4 lg:pt-24">
      <div className="flex w-full flex-col gap-6 px-3 lg:gap-24 lg:px-[6.25vw]">
        <ContentBlock {...service.approach} centerOnMobile bodyLeft />
        <div className="flex w-full flex-col items-center gap-8 lg:items-stretch lg:gap-12">
          <ContentBlock {...service.included} centerOnMobile bodyLeft />
          <ArrowCtaButton label={service.cta.label} href={service.cta.href} />
        </div>
      </div>
    </section>
  );
}
