import { Suspense } from "react";
import { MODULAR_SERVICE_DETAILS } from "./const/servicedetails";
import ServiceDetailContent from "./ServiceDetailContent";

export function generateStaticParams() {
  return MODULAR_SERVICE_DETAILS.map(({ slug }) => ({ slug }));
}

export default function ModularServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="w-full">
      <Suspense fallback={<div className="min-h-screen w-full" />}>
        <ServiceDetailContent params={params} />
      </Suspense>
    </main>
  );
}
