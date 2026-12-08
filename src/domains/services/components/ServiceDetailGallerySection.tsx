import ImagePair from "@/shared/components/ImagePair/ImagePair";
import type { ServiceDetail } from "@/domains/services/constants/services";

export default function ServiceDetailGallerySection({ service }: { service: ServiceDetail }) {
  return (
    <section className="w-full bg-[#FFFFFF] pt-10 lg:pt-16">
      <div className="w-full px-3 lg:px-[6.25vw]">
        <ImagePair images={service.images} />
      </div>
    </section>
  );
}
