import { Suspense } from "react";
import { FaqSection, MeaningfulCtaSection } from "@/domains/home";
import Banner from "@/shared/components/Bannersection";
import { SERVICES_BANNER, SERVICE_DETAILS } from "@/domains/services/constants/services";
import ServiceDetailContent from "@/domains/services/components/ServiceDetailContent";

export function generateStaticParams() {
  return SERVICE_DETAILS.map((service) => ({ slug: service.slug }));
}

export default function PremiumServiceDetailPage({
  params,
}: PageProps<"/premium/services/[slug]">) {
  return (
    <main className="w-full">
      <Banner image={SERVICES_BANNER.image} content={SERVICES_BANNER.content} />
      <Suspense fallback={<div className="min-h-screen w-full" />}>
        <ServiceDetailContent params={params} />
      </Suspense>
      <FaqSection />
      <MeaningfulCtaSection />
    </main>
  );
}