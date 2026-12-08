import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import { guides } from "../constants/home";
import s from "../modular.module.css";

export default function ModularInsights() {
  return (
    <section id="insights" className={s.insights}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <Typography
              as="span"
              variant="tattva-label"
              className="block uppercase text-inherit"
            >
              Insights
            </Typography>
            <Typography
              as="h2"
              variant="tattva-display-mobile"
              className="font-bold leading-[1.12] tracking-[-0.88px] text-inherit"
            >
              Ideas &amp; Guides for a Better
              <br className="hidden md:inline" /> Home
            </Typography>
          </div>
          <Link href="/blogs">
            <Typography as="span" variant="tattva-control" className="text-inherit">
              View All Insights →
            </Typography>
          </Link>
        </div>

        <div className={s.three}>
          {guides.map(({ title, category, readMinutes, asset }) => (
            <article key={title}>
              <Image
                src={`/images/modular/${asset}.webp`}
                width={450}
                height={336}
                alt={title}
                sizes="(max-width: 48rem) 92vw, 25vw"
              />
              <Typography
                as="span"
                variant="tattva-label"
                className="block uppercase text-inherit"
              >
                {category} <span>◷ {readMinutes} min read</span>
              </Typography>
              <Typography
                as="h3"
                variant="tattva-body"
                className="font-bold leading-[1.375] tracking-[-0.36px] text-inherit"
              >
                {title}
              </Typography>
              <Link href="/blogs">
                <Typography as="span" variant="tattva-control" className="text-inherit">
                  Read Article →
                </Typography>
              </Link>
            </article>
          ))}
        </div>

        <Typography
          as="p"
          variant="tattva-editorial-draft-pricing-disclaimer-13"
          className={s.note}
        >
          Article content shown is placeholder. Replace with actual articles
          when supplied.
        </Typography>
      </div>
    </section>
  );
}
