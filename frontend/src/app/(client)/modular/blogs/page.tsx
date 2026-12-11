import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import { MODULAR_PAGE } from "@/domains/modular/constants/styles";
import BannerSection from "@/domains/modular/components/blogs/components/banner";
import FeaturedArticle from "@/domains/modular/components/blogs/components/featured-article";
import LatestArticles from "@/domains/modular/components/blogs/components/latestarticles";
export default function ModularEstimatePage() {
  return (
    <main className="w-full">
      <BannerSection />
      <FeaturedArticle />
      <LatestArticles />
      <div className={MODULAR_PAGE}>
        <ModularEstimateForm />
      </div>
    </main>
  );
}