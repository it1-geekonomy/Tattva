import Bannersection from "@/domains/contact/components/banner";
import Contactsection from "@/domains/contact/components/ContactSection";
import CTAsection from "@/domains/contact/components/CTAsection";
import FAQsection from "@/domains/home/components/FaqSection";
import MeaningfulCtaSection from "@/domains/home/components/MeaningfulCtaSection";

export default function PremiumContactUsPage() {
  return (
    <main>
      <Bannersection />
      <Contactsection />
      <CTAsection />
      <FAQsection />
      <MeaningfulCtaSection />
    </main>
  );
}