import ServiceCard, { type ServiceCardData } from "@/shared/components/ServiceCard/ServiceCard";

interface ServiceCardGridProps {
  services: ServiceCardData[];
  ctaLabel: string;
}

/** 1 column on phones, 2 on tablets, 4 from 1280px. Cards share one height. */
export default function ServiceCardGrid({ services, ctaLabel }: ServiceCardGridProps) {
  return (
    <ul className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4 xl:gap-10">
      {services.map((service) => (
        <li key={service.id} className="flex">
          <ServiceCard service={service} ctaLabel={ctaLabel} />
        </li>
      ))}
    </ul>
  );
}
