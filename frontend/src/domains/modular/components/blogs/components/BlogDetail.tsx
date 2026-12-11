import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import type { Article } from "@/domains/modular/components/blogs/conatsnts/articles";
import { ARTICLE_DETAIL } from "@/domains/modular/components/blogs/conatsnts/articledetail";

const LABEL = "font-manrope font-semibold uppercase tracking-[0.08em] text-[#AC2A4E]";
const HEADING = "font-manrope font-semibold normal-case text-[#494949]";
const BODY = "font-manrope font-normal normal-case text-[#494949]";

export default function BlogDetail({ article }: { article: Article }) {
  const { title, category, date } = article;
  const { readTime, intro, heroImage, opening, sections } = ARTICLE_DETAIL;

  return (
    <article className="flex w-full flex-col gap-[clamp(24px,3vw,56px)] bg-[#F5F2EF] px-[clamp(20px,6.04vw,116px)] pb-[clamp(40px,5vw,96px)] pt-[calc(var(--header-height,clamp(60px,6vw,100px))_+_clamp(24px,4vw,72px))]">
      <header className="flex flex-col gap-[clamp(12px,1.25vw,24px)]">
        <Typography variant="body-lg" as="p" className={LABEL}>
          {category} · <time dateTime={date.iso}>{date.display}</time> · {readTime}
        </Typography>
        <Typography variant="display-2xl" as="h1" className={HEADING}>
          {title}
        </Typography>
        <Typography variant="h2" as="p" className={`${BODY} max-w-[60ch]`}>
          {intro}
        </Typography>
      </header>

      <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[2/1] lg:aspect-[31/10]">
        <Image src={heroImage.src} alt={heroImage.alt} fill priority sizes="90vw" className="object-cover" />
      </div>

      <Typography variant="h2" as="p" className={BODY}>
        {opening}
      </Typography>

      {sections.map(({ label, heading, body, figure, note }) => (
        <section key={label} className="flex flex-col gap-[clamp(14px,1.5vw,28px)] border-t border-[#DEDAD1] pt-[clamp(24px,3vw,56px)]">
          <Typography variant="body-lg" as="p" className={LABEL}>
            {label}
          </Typography>
          <Typography variant="display-2xl" as="h2" className={HEADING}>
            {heading}
          </Typography>
          <Typography variant="h2" as="p" className={BODY}>
            {body}
          </Typography>

          {figure && (
  <div className="flex w-full flex-col gap-3 lg:w-[60%]">
    <div className="relative aspect-[3/2] w-full overflow-hidden md:aspect-[2/1]">
      <Image src={figure.src} alt={figure.alt} fill sizes="(min-width: 1024px) 55vw, 90vw" className="object-cover" />
    </div>
    <Typography variant="h2" as="p" className={BODY}>
      {figure.caption}
    </Typography>
  </div>
)}

          <Typography variant="h2" as="p" className={BODY}>
            {note}
          </Typography>
        </section>
      ))}

      <Link href="/blogs" className="self-start border-t border-[#DEDAD1] pt-4 text-[#AC2A4E]">
        <Typography variant="body-xl" as="span" className="font-manrope font-semibold normal-case text-[#AC2A4E]">
          ← Back to all articles
        </Typography>
      </Link>
    </article>
  );
}