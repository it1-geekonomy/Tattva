import Banner from "@/shared/components/modularbanner";
import { SERVICE_BANNER } from "@/lib/constants/modularservicebanner";
import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import OurServices from "./components/OurServices";
import ServicesProcess from "./components/ServicesProcess";
import WhyTattvaStandsOut from "./components/WhyTattvaStandsOut";
import ServicesFaq from "./components/ServicesFaq";
import ServicesBenefits from "./components/ServicesBenefits";

export default function ModularServicesView() {
  return (
    <main>
      <Banner {...SERVICE_BANNER} />
      <ServicesProcess />
      <OurServices />
      <WhyTattvaStandsOut />
      <ServicesFaq />
      <ServicesBenefits />
      <ModularEstimateForm />
    </main>
  );
}
