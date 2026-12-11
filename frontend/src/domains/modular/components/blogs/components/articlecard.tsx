import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import type { Article } from "@/domains/modular/components/blogs/conatsnts/articles";

export default function ArticleCard({ article }: { article: Article }) {
  const { slug, title, description, category, date, image } = article;

  return (
    <article className="relative flex flex-col items-start md:row-span-5 md:grid md:grid-rows-subgrid md:justify-items-start gap-[clamp(10px,1vw,18px)] max-md:mx-auto max-md:w-full max-md:max-w-[640px] max-md:gap-2">
      <div className="relative aspect-[5/4] w-full overflow-hidden max-md:aspect-[16/9]">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw"
          className="object-cover"
        />
      </div>

      <Typography
        variant="body-lg"
        as="p"
        className="mt-[clamp(4px,0.8vw,14px)] flex flex-wrap gap-x-2 max-[479px]:flex-col font-manrope font-semibold uppercase tracking-[0.08em] text-[#AC2A4E]"
      >
        <span>{category}</span>
        <span aria-hidden="true" className="max-[479px]:hidden">·</span>
        <time dateTime={date.iso} className="whitespace-nowrap">{date.display}</time>
      </Typography>

      <Typography
        variant="display-xl"
        as="h3"
        className="font-manrope font-medium normal-case text-[#292B25]"
      >
        {title}
      </Typography>

      <Typography
        variant="h3"
        as="p"
        className="font-manrope font-normal normal-case text-[#77776F]"
      >
        {description}
      </Typography>

      <Link
        href={`/blogs/${slug}`}
        className="mt-auto inline-flex items-center gap-[clamp(10px,1vw,18px)] py-1 after:absolute after:inset-0 text-[#292B25] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#292B25]"
      >
        <Typography variant="body-xl" as="span" className="font-manrope font-semibold normal-case text-[#292B25]">
          Read More<span className="sr-only">: {title}</span>
        </Typography>
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}