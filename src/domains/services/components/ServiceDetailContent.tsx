import { notFound } from "next/navigation";
import { getServiceDetail } from "@/domains/services/constants/services";
import ServiceDetailIntroSection from "@/domains/services/components/ServiceDetailIntroSection";
import ServiceDetailGallerySection from "@/domains/services/components/ServiceDetailGallerySection";
import ServiceDetailContentSection from "@/domains/services/components/ServiceDetailContentSection";

interface ServiceDetailContentProps {
  params: Promise<{ slug: string }>;
}

/** Reads the URL slug inside Suspense so the page shell stays shareable. */
export default async function ServiceDetailContent({ params }: ServiceDetailContentProps) {
  const { slug } = await params;
  const service = getServiceDetail(slug);
  if (!service) notFound();

  return (
    <>
      <ServiceDetailIntroSection service={service} />
      <ServiceDetailGallerySection service={service} />
      <ServiceDetailContentSection service={service} />
    </>
  );
}
