import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogDetail from "@/domains/modular/components/blogs/components/BlogDetail";
import RelatedArticles from "@/domains/modular/components/blogs/components/RelatedArticles";
import { ARTICLES } from "@/domains/modular/components/blogs/conatsnts/articles";
import BannerSection from "@/domains/modular/components/blogs/components/banner";

type Props = { params: Promise<{ slug: string }> };

const findArticle = (slug: string) => ARTICLES.find((article) => article.slug === slug);

export function generateStaticParams() {
  return ARTICLES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = findArticle((await params).slug);
  return article ? { title: article.title, description: article.description } : {};
}

async function BlogDetailContent({ params }: Props) {
  const article = findArticle((await params).slug);
  if (!article) notFound();

  return (
    <>
    <BannerSection />
      <BlogDetail article={article} />
      <RelatedArticles current={article} />
    </>
  );
}

export default function BlogDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-screen bg-[#F5F2EF]" />}>
      <BlogDetailContent params={params} />
    </Suspense>
  );
}