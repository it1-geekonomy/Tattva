import Bannersection from "@/domains/ourwork/components/banner";
import Ourservice from "@/domains/ourwork/components/ourworkgridsection";
import FAQsection from "@/domains/home/components/FaqSection";
import MeaningfulCtaSection from "@/domains/home/components/MeaningfulCtaSection";

export default function PremiumOurWorkPage() {
  return (
    <main>
      <Bannersection />
      <Ourservice />
      <FAQsection />
      <MeaningfulCtaSection />
    </main>
  );
}