import { isRecord } from "../../lib/admin-api";

export type ContentStatus = "draft" | "published" | "archived";
export type ListMode = "active" | "trash";

export type Faq = {
  id: string;
  question: string;
  answer: string;
  displayOrder: number;
  status: ContentStatus;
  deletedAt: string | null;
};

export type FaqForm = {
  question: string;
  answer: string;
  displayOrder: string;
  status: ContentStatus;
};

export type FaqCreateItemForm = Omit<FaqForm, "status">;

export type FaqPage = {
  items: Faq[];
  page: number;
  total: number;
  totalPages: number;
};

export const emptyFaqForm: FaqForm = {
  question: "",
  answer: "",
  displayOrder: "1",
  status: "draft",
};

export function emptyCreateItem(displayOrder: number): FaqCreateItemForm {
  return {
    question: "",
    answer: "",
    displayOrder: String(displayOrder),
  };
}

function isContentStatus(value: unknown): value is ContentStatus {
  return value === "draft" || value === "published" || value === "archived";
}

export function parseFaqPage(payload: unknown): FaqPage {
  const faqs = isRecord(payload) ? payload.data : undefined;
  const meta = isRecord(payload) ? payload.meta : undefined;
  if (
    !Array.isArray(faqs) ||
    !isRecord(meta) ||
    typeof meta.page !== "number" ||
    typeof meta.total !== "number" ||
    typeof meta.totalPages !== "number"
  ) {
    throw new Error("The FAQs API returned an unexpected response.");
  }

  const items = faqs.map((faq) => {
    if (
      !isRecord(faq) ||
      typeof faq.id !== "string" ||
      typeof faq.question !== "string" ||
      typeof faq.answer !== "string" ||
      typeof faq.displayOrder !== "number" ||
      !isContentStatus(faq.status) ||
      (typeof faq.deletedAt !== "string" && faq.deletedAt !== null)
    ) {
      throw new Error("The FAQs API returned an incomplete record.");
    }

    return {
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      displayOrder: faq.displayOrder,
      status: faq.status,
      deletedAt: faq.deletedAt,
    };
  });

  return {
    items,
    page: meta.page,
    total: meta.total,
    totalPages: meta.totalPages,
  };
}
