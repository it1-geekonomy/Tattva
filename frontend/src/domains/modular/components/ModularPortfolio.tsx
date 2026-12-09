import Image from "next/image";
import Typography from "@/lib/Typography";
import { projects } from "../constants/home";
import s from "../modular.module.css";

export default function ModularPortfolio() {
  return (
    <section id="portfolio" className={s.work}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <Typography
              as="span"
              variant="tattva-label"
              className="block uppercase text-inherit"
            >
              Our Work
            </Typography>
            <Typography
              as="h2"
              variant="tattva-display-mobile"
              className="text-inherit"
            >
              Spaces Designed Around
              <br /> Living
            </Typography>
            <Typography as="p" variant="tattva-body-small" className="text-inherit">
              Explore modular spaces shaped by thoughtful planning, functional
              design and attention to detail.
            </Typography>
          </div>
          <a href="#estimate">
            <Typography as="span" variant="tattva-control" className="text-inherit">
              Start Your Project →
            </Typography>
          </a>
        </div>

        <div className={s.three}>
          {projects.map(({ name, category, asset }) => {
            const imageSrc = `/images/modular/${asset}.webp`;
            return (
              <article key={name}>
                <Image
                  src={imageSrc}
                  alt={name}
                  width={452}
                  height={338}
                  sizes="(max-width: 48rem) 92vw, 25vw"
                />
                <a
                  className={s.floatLink}
                  href={imageSrc}
                  aria-label={`View ${name}`}
                >
                  <Typography as="span" variant="tattva-control" className="text-inherit">
                    View Project →
                  </Typography>
                </a>
                <Typography
                  as="span"
                  variant="tattva-label"
                  className="block uppercase text-inherit"
                >
                  {category}
                </Typography>
                <Typography
                  as="h3"
                  variant="tattva-body"
                  className="font-bold leading-[1.5556] tracking-[-0.36px] text-inherit"
                >
                  {name}
                </Typography>
              </article>
            );
          })}
        </div>

        <Typography
          as="p"
          variant="tattva-editorial-draft-pricing-disclaimer-13"
          className={s.note}
        >
          Portfolio projects shown are representative examples. Project names
          and imagery may be replaced with verified client projects.
        </Typography>
      </div>
    </section>
  );
}
