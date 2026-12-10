import { Suspense } from "react";
import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import { PORTFOLIO_PROJECTS } from "../const/portfolio";
import PortfolioDetailContent from "./PortfolioDetailContent";

export function generateStaticParams() {
  return PORTFOLIO_PROJECTS.filter((project) => project.detail).map(
    (project) => ({
      slug: project.slug,
    }),
  );
}

interface PortfolioDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function PortfolioDetailPage({
  params,
}: PortfolioDetailPageProps) {
  return (
    <main className="w-full">
      <Suspense fallback={<div className="min-h-screen w-full" />}>
        <PortfolioDetailContent params={params} />
      </Suspense>
      <ModularEstimateForm />
    </main>
  );
}
