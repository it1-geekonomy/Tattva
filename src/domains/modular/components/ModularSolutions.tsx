import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { Boxes, ChefHat, Shirt, Sofa } from "lucide-react";
import Typography from "@/lib/Typography";
import { solutions, type Solution } from "../constants/home";
import s from "../modular.module.css";

const SOLUTION_ICONS: Record<Solution["photo"], LucideIcon> = {
  "solution-kitchen": ChefHat,
  "solution-wardrobe": Shirt,
  "solution-storage": Boxes,
  "solution-custom": Sofa,
};

export default function ModularSolutions() {
  return (
    <section id="solutions" className={s.solutions}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <Typography
              as="span"
              variant="tattva-label"
              className="block uppercase text-inherit"
            >
              Our Solutions
            </Typography>
            <Typography
              as="h2"
              variant="tattva-display-mobile"
              className="text-inherit"
            >
              Modular Interiors for
              <br /> Every Need
            </Typography>
          </div>
          <Typography as="p" variant="tattva-body-small" className="text-inherit">
            From kitchens to wardrobes to complete custom interiors, each
            solution is designed, manufactured and installed by our in-house
            team.
          </Typography>
        </div>

        <div className={s.two}>
          {solutions.map(({ name, photo: asset, copy }) => {
            const Icon = SOLUTION_ICONS[asset];
            return (
              <article key={name} id={asset}>
                <Image
                  src={`/images/modular/${asset}.webp`}
                  width={696}
                  height={432}
                  alt={name}
                  sizes="(max-width: 48rem) 92vw, 37vw"
                />
                <div className={s.solutionDetails}>
                  <a href="#services">
                    <Typography as="span" variant="tattva-control" className="text-inherit">
                      Explore Solution →
                    </Typography>
                  </a>
                  <Typography
                    as="h3"
                    variant="tattva-body"
                    className="font-semibold leading-snug text-inherit"
                  >
                    <Icon aria-hidden="true" strokeWidth={1.6} />
                    {name}
                  </Typography>
                  <Typography
                    as="p"
                    variant="tattva-editorial-inclusion-15"
                    className="text-inherit"
                  >
                    {copy}
                  </Typography>
                </div>
              </article>
            );
          })}
        </div>

        <a className={s.button} href="#services">
          <Typography as="span" variant="body-xl" className="text-inherit">
            View All →
          </Typography>
        </a>
      </div>
    </section>
  );
}
