import { Suspense } from "react";
import { SiteScopedCollectionRoute } from "../../components/SiteScopedCollectionRoute";

export default function SiteFaqsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#faf8f8]" />}>
      <SiteScopedCollectionRoute resource="faqs" />
    </Suspense>
  );
}
