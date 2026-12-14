import { LegalDocumentsManager } from "../features/legal-documents/LegalDocumentsManager";

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentsManager
      documentType="privacy_policy"
      pageTitle="Privacy Policy"
    />
  );
}
