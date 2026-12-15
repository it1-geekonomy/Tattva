import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import type { Article } from "@/domains/modular/components/blogs/conatsnts/articles";
import { ARTICLE_DETAIL } from "@/domains/modular/components/blogs/conatsnts/articledetail";

const LABEL = "font-manrope font-semibold uppercase tracking-[0.12em]! text-[#AC2A4E]";
const TITLE = "font-manrope font-semibold! normal-case tracking-[0.02em]! text-[#494949]";
const HEADING = "font-manrope font-medium! normal-case tracking-[0.02em]! text-[#494949]";
const BODY = "font-manrope font-normal! normal-case text-[#494949]! leading-[1.7]! tracking-[0.02em]!";

export default function BlogDetail({ article }: { article: Article }) {
  const { title, category, date } = article;
  const { readTime, intro, heroImage, opening, sections } = ARTICLE_DETAIL;

  return (
    <article className="flex w-full flex-col gap-[clamp(20px,1.67vw,32px)] bg-[#F5F2EF] px-[clamp(20px,6.04vw,116px)] pb-[clamp(40px,5vw,96px)] pt-[calc(var(--header-height,clamp(60px,6vw,100px))_+_clamp(24px,4vw,72px))]">
      <header className="mb-[clamp(4px,1.25vw,24px)] flex flex-col gap-[clamp(12px,1.25vw,24px)]">
        <Typography variant="body-lg" as="p" className={LABEL}>
          {category}
          <span aria-hidden="true" className="mx-[0.85em]">·</span>
          <time dateTime={date.iso}>{date.display}</time>
          <span aria-hidden="true" className="mx-[0.85em]">·</span>
          {readTime}
        </Typography>
        <Typography variant="display-2xl" as="h1" className={`${TITLE} mt-[clamp(0px,0.42vw,8px)]`}>
          {title}
        </Typography>
        <Typography variant="h2" as="p" className={`${BODY} mt-[clamp(0px,0.7vw,13px)] max-w-[65ch] lg:max-w-[50vw]`}>
          {intro}
        </Typography>
      </header>

      <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[2/1] lg:aspect-[31/10]">
        <Image src={heroImage.src} alt={heroImage.alt} fill priority sizes="90vw" className="object-cover" />
      </div>

      <Typography variant="h2" as="p" className={`${BODY} mt-[clamp(32px,3.35vw,64px)]`}>
        {opening}
      </Typography>

      {sections.map(({ label, heading, body, figure, note }) => (
        <section key={label} className="flex flex-col gap-[clamp(16px,1.67vw,32px)] border-t border-[#DEDAD1] pt-[clamp(24px,2.1vw,40px)]">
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
            <figure className="flex w-full flex-col gap-[clamp(12px,1.25vw,24px)]">
              <div className="relative aspect-[3/2] w-full overflow-hidden md:aspect-[2/1] lg:w-[60%]">
                <Image src={figure.src} alt={figure.alt} fill sizes="(min-width: 1024px) 55vw, 90vw" className="object-cover" />
              </div>
              <Typography variant="h3" as="p" className={`${BODY} w-full`}>
                {figure.caption}
              </Typography>
            </figure>
          )}

          <Typography variant="h2" as="p" className={BODY}>
            {note}
          </Typography>
        </section>
      ))}

      <div className="mt-[clamp(4px,1.25vw,24px)] w-full border-t border-[#DEDAD1] pt-4">
        <Link href="/blogs" className="inline-block text-[#AC2A4E]">
          <Typography variant="body-xl" as="span" className="font-manrope font-semibold normal-case text-[#AC2A4E]">
            ← Back to all articles
          </Typography>
        </Link>
      </div>
    </article>
  );
}