import { notFound } from "next/navigation";
import Banner from "@/shared/components/modularbanner";
import ModularEstimateForm from "@/domains/modular/components/ModularEstimateForm";
import ServicesProcess from "../components/ServicesProcess";
import ServiceIntro from "./components/ServiceIntro";
import ServiceLayouts from "./components/ServiceLayouts";
import ServiceDesignDetails from "./components/ServiceDesignDetails";
import WhyTattvaStandsOut from "../components/WhyTattvaStandsOut";
import ServicesFaq from "../components/ServicesFaq";
import ServicesBenefits from "../components/ServicesBenefits";
import { SERVICE_DETAIL_PROCESS } from "../const/process";
import { getModularServiceDetail } from "./const/servicedetails";

export default async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getModularServiceDetail(slug);
  if (!service) notFound();

  return (
    <>
      <Banner {...service.banner} />
      <ServicesProcess {...SERVICE_DETAIL_PROCESS} />
      <ServiceIntro {...service.intro} />
      <ServiceLayouts {...service.layouts} />
      <ServiceDesignDetails {...service.designDetails} />
      <WhyTattvaStandsOut />
      <ServicesFaq />
      <ServicesBenefits />
      <ModularEstimateForm />
    </>
  );
}
