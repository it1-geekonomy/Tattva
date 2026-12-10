import PageHero from "@/shared/components/PageHero/PageHero";
import { CONTACT_HERO } from "./constants/contact";
import ContactEnquirySection from "./components/contact/ContactEnquirySection";
import ContactFaqSection from "./components/contact/ContactFaqSection";
import ModularEstimateForm from "./components/ModularEstimateForm";
import { MODULAR_PAGE } from "./constants/styles";

/** Modular "Contact Us" page, shown on /contact-us when Modular is selected. */
export default function ModularContact() {
  return (
    <main className="w-full">
      <PageHero {...CONTACT_HERO} />
      <ContactEnquirySection />
      <ContactFaqSection />
      {/* The estimate form relies on the Modular page styles, so only it is wrapped. */}
      <div className={MODULAR_PAGE}>
        <ModularEstimateForm />
      </div>
    </main>
  );
}
