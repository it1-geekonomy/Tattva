// app/about/page.tsx
import Bannersection from "@/domains/about/components/banner";
import AboutTattva from "@/domains/about/components/aboutTattva";
import StatSection from "@/domains/about/components/statsection";
import AboutTeam from "@/domains/about/components/AboutTeam";
import FAQsection from "@/domains/home/components/FaqSection";
import MeaningfulCtaSection from "@/domains/home/components/MeaningfulCtaSection";

export default function AboutPage() {
  return (
    <main>
      <Bannersection />
        <AboutTattva />
        <StatSection />
        <AboutTeam />
         <div className="lg:pt-[clamp(32px,3vw,64px)]">
        <FAQsection />
        </div>
        <MeaningfulCtaSection />
    </main>
  );
}