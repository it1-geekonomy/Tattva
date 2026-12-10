import PageHero from "@/shared/components/PageHero/PageHero";

export const ESTIMATE_HERO = {
  eyebrow: "Get Free Estimate",
  heading: "Let's Plan Your Dream Space.",
  description:
    "Tell us about your home and requirements. Our team will help you take the first step towards a personalised interior solution.",
  image: {
    src: "/getfreeestimate/estimatebanner.png",
    alt: "Modern living room with a cream sofa, wooden slat wall and a pendant lamp",
  },
} as const;
export default function GetfreeEstimatePage() {
  return <PageHero {...ESTIMATE_HERO} />;
}