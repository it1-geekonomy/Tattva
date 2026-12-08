import Image from "next/image";
import Typography from "@/lib/Typography";
import { services } from "../constants/home";
import s from "../modular.module.css";

export default function ModularServices() {
  return (
    <section id="services" className={s.services}>
      <div className={s.split}>
        <div>
          <Typography
            as="span"
            variant="tattva-label"
            className="block uppercase text-inherit"
          >
            Our Services
          </Typography>
          <Typography
            as="h2"
            variant="tattva-heading"
            className="text-inherit"
          >
            Interiors Made for
            <br className="hidden md:inline" /> The Way You Live
          </Typography>
        </div>
        <div>
          <Typography as="p" variant="tattva-body" className="text-inherit">
            From a single room to a complete transformation, we create interiors
            that balance beautiful design with everyday living. Explore tailored
            solutions for your home, workspace and everything in between.
          </Typography>
          <a href="#estimate">
            <Typography
              as="span"
              variant="tattva-control"
              className="leading-none uppercase text-inherit"
            >
              Book a design consultation →
            </Typography>
          </a>
        </div>
      </div>

      <div className={s.serviceGrid}>
        {services.map(({ name, copy, asset }) => (
          <article key={name}>
            <Image
              fill
              src={`/images/modular/${asset}.webp`}
              alt=""
              sizes="(max-width: 48rem) 92vw, 44vw"
            />
            <div>
              <Typography as="h3" variant="tattva-title-compact" className="text-inherit">
                {name}
              </Typography>
              <Typography as="p" variant="tattva-body-small" className="text-inherit">
                {copy}
              </Typography>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
