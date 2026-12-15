import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { guides } from "../constants/home";
import {
  MODULAR_NOTE,
  MODULAR_SPLIT,
  MODULAR_THREE,
} from "../constants/styles";

export default function ModularInsights() {
  return (
    <section id="insights" className="bg-[#f6f3ee] py-12 md:pt-[6vw] md:pb-[5vw]">
      <div className="mx-auto w-[90%] md:w-[84%] xl:max-w-[88.75rem]">
        <div className={cn(MODULAR_SPLIT, "items-center text-center md:items-end md:text-left")}>
          <div>
            <Typography
              as="span"
              variant="label-12"
              className="mb-[1.2em] block text-[#595e49] uppercase"
            >
              Insights
            </Typography>
            <Typography
              as="h2"
              variant="heading-44"
              className="font-semibold leading-[1.12] tracking-[-0.88px] text-inherit"
            >
              Ideas &amp; Guides for a Better
              <br className="hidden md:inline" /> Home
            </Typography>
          </div>
          <Link href="/blogs" className="text-[#484d39]">
            <Typography as="span" variant="label-14" className="text-inherit">
              View All Insights →
            </Typography>
          </Link>
        </div>

        <div className={MODULAR_THREE}>
          {guides.map(({ title, category, readMinutes, asset }) => (
            <article key={title}>
              <div className="relative aspect-[450/336] w-full overflow-hidden">
                <Image
                  src={`/images/modular/${asset}`}
                  fill
                  alt={title}
                  sizes="(max-width: 48rem) 92vw, 25vw"
                  className="object-cover"
                />
              </div>
              <Typography
                as="span"
                variant="label-12"
                className="mt-[1.3em] mb-[0.65em] block text-[#595e49] uppercase"
              >
                {category}{" "}
                <span className="font-normal tracking-normal text-[#87837e] normal-case">
                  ◷ {readMinutes} min read
                </span>
              </Typography>
              <Typography
                as="h3"
                variant="body-18"
                className="font-semibold leading-[1.375] tracking-[-0.36px] text-inherit"
              >
                {title}
              </Typography>
              <Link href="/blogs" className="mt-[1.4em] inline-block text-[#484d39]">
                <Typography as="span" variant="label-14" className="text-inherit">
                  Read Article →
                </Typography>
              </Link>
            </article>
          ))}
        </div>

        <Typography
          as="p"
          variant="caption-13"
          className={MODULAR_NOTE}
        >
          Article content shown is placeholder. Replace with actual articles
          when supplied.
        </Typography>
      </div>
    </section>
  );
}
