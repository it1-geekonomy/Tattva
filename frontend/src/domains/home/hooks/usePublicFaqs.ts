"use client";

import { useEffect, useState } from "react";

export type PublicFaq = {
  id: string;
  question: string;
  answer: string;
};

type SiteType = "premium" | "modular";
type FaqState =
  | { status: "loading"; faqs: PublicFaq[]; error: "" }
  | { status: "ready"; faqs: PublicFaq[]; error: "" }
  | { status: "error"; faqs: PublicFaq[]; error: string };

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061/api"
).replace(/\/+$/, "");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseFaqs(payload: unknown): PublicFaq[] {
  const faqs = isRecord(payload) ? payload.data : undefined;
  if (!Array.isArray(faqs)) {
    throw new Error("The FAQs API returned an unexpected response.");
  }

  return faqs.map((faq) => {
    if (
      !isRecord(faq) ||
      typeof faq.id !== "string" ||
      typeof faq.question !== "string" ||
      typeof faq.answer !== "string"
    ) {
      throw new Error("The FAQs API returned an incomplete record.");
    }

    return {
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
    };
  });
}

async function fetchPublicFaqs(siteType: SiteType): Promise<PublicFaq[]> {
  const query = new URLSearchParams({ siteType });
  const response = await fetch(`${apiBaseUrl}/faqs/public?${query}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Could not load FAQs (${response.status}).`);
  }

  return parseFaqs(await response.json());
}

export function usePublicFaqs(siteType: SiteType) {
  const [state, setState] = useState<FaqState>({
    status: "loading",
    faqs: [],
    error: "",
  });

  useEffect(() => {
    let active = true;
    void fetchPublicFaqs(siteType)
      .then((faqs) => {
        if (active) setState({ status: "ready", faqs, error: "" });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            faqs: [],
            error:
              error instanceof Error ? error.message : "Could not load FAQs.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [siteType]);

  return {
    faqs: state.faqs,
    isLoading: state.status === "loading",
    errorMessage: state.status === "error" ? state.error : "",
  };
}
