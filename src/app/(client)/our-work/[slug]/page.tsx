import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import Typography from "@/lib/Typography";
import Bannersection from "@/domains/ourwork/components/banner";
import FAQsection from "@/domains/home/components/FaqSection";
import MeaningfulCtaSection from "@/domains/home/components/MeaningfulCtaSection";
import ProjectGallery from "@/domains/ourwork/components/ProjectGallery";
import { PROJECTS } from "@/domains/ourwork/constants/projects";
import { getProjectDetail } from "@/domains/ourwork/constants/projectDetails";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return [...new Set(PROJECTS.map((p) => p.slug))].map((slug) => ({ slug }));
}

export default function ProjectPage({ params }: { params: Params }) {
  return (
    <main>
         <Bannersection />
      <Suspense fallback={<div className="min-h-screen" />}>
        <ProjectDetails params={params} />
      </Suspense>

      <FAQsection />
      <MeaningfulCtaSection />
    </main>
  );
}

async function ProjectDetails({ params }: { params: Params }) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();

  const detail = getProjectDetail(slug);
  const facts = [
    ["Location", project.location],
    ["Date", project.year],
    ["Service", detail.service],
    ["Size", project.area],
  ];

  return (
    <div className="px-[clamp(20px,6.04vw,116px)] pt-[clamp(32px,5vw,96px)]">
      <div className="grid gap-[clamp(8px,0.8vw,16px)] sm:grid-cols-2">
        {detail.heroImages.map((src, i) => (
          <div key={src} className="relative aspect-[17/10] overflow-hidden">
            <Image
              src={src}
              alt={`${project.title} view ${i + 1}`}
              fill
              priority
              sizes="(min-width: 640px) 45vw, 90vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      <div className="mt-[clamp(32px,4vw,80px)] flex flex-col gap-[clamp(12px,2vw,32px)] md:flex-row md:items-center md:justify-between">
        <Typography variant="stat" as="h1" className="font-manrope font-medium text-[#000000]">
          {detail.headingStart}{" "}
          <span className="text-[#AC2A4E]">{detail.headingAccent}</span>
        </Typography>
        <Typography
          variant="body-lg"
          as="p"
          className="font-manrope font-medium text-[#313131] md:max-w-[32ch]"
        >
          {detail.intro}
        </Typography>
      </div>

      <div className="mt-[clamp(32px,4vw,72px)] grid gap-[clamp(24px,4vw,80px)] md:grid-cols-[1fr_2.8fr]">
        <dl className="self-start md:sticky md:top-[clamp(96px,10vw,160px)]">
          {facts.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[2fr_3fr] gap-[clamp(8px,1vw,16px)] border-b border-[#D9D9D9] py-[clamp(10px,1.2vw,22px)]"
            >
              <Typography variant="body-sm" as="p" className="font-manrope font-medium text-[#000000]">
                {label}
              </Typography>
              <Typography variant="body-sm" as="p" className="font-manrope font-medium text-[#717171]">
                {value}
              </Typography>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-[clamp(16px,2vw,36px)]">
          {detail.paragraphs.map((text) => (
            <Typography key={text} variant="body-lg" as="p" className="font-manrope font-medium text-[#313131]">
              {text}
            </Typography>
          ))}
        </div>
      </div>

      <section aria-labelledby="gallery-heading" className="mt-[clamp(48px,6vw,120px)]">
        <Typography
          variant="stat"
          as="h2"
          id="gallery-heading"
          className="mb-[clamp(20px,3vw,48px)] font-manrope font-medium text-[#000000]"
        >
          Project Gallery
        </Typography>
        <ProjectGallery images={detail.gallery} title={project.title} />
      </section>
    </div>
  );
}