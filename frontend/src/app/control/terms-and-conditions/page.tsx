import { LegalDocumentsManager } from "../components/LegalDocumentsManager";

export default function TermsAndConditionsPage() {
  return (
    <LegalDocumentsManager
      documentType="terms_and_conditions"
      pageTitle="Terms & Conditions"
    />
  );
}
