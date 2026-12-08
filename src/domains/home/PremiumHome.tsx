import {
  AboutSection,
  FaqSection,
  HomeBanner,
  MeaningfulCtaSection,
  WayWeWorkSection,
} from "@/domains/home";
import ProjectsSection from "@/domains/home/components/ProjectsSection";
import ServicesSection from "@/domains/home/components/ServicesSection";
import TestimonialsSection from "@/domains/home/components/TestimonialsSection";
import WayWeWorkVideoSection from "@/domains/home/components/WayWeWorkVideoSection";

export default function PremiumHome() {
  return (
    <main className="min-h-screen bg-white">
      <HomeBanner />
      <AboutSection />
      <ServicesSection />
      <ProjectsSection />
      <WayWeWorkSection />
      <WayWeWorkVideoSection />
      <TestimonialsSection />
      <FaqSection />
      <MeaningfulCtaSection />
    </main>
  );
}
