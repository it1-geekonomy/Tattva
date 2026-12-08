import {
  CircleCheck,
  Layers,
  PanelsLeftBottom,
  PanelsTopLeft,
} from "lucide-react";
import Typography from "@/lib/Typography";
import s from "../modular.module.css";

const BENEFITS = [
  { icon: PanelsLeftBottom, label: "Tailored to Your Space" },
  { icon: Layers, label: "Quality Materials" },
  { icon: PanelsTopLeft, label: "Design-Led Solutions" },
  { icon: CircleCheck, label: "End-to-End Execution" },
] as const;

export default function ModularHero() {
  return (
    <>
      <section className={s.hero}>
        <div>
          <Typography
            as="span"
            variant="tattva-editorial-editorial-folio-12"
            className="block uppercase text-inherit"
          >
            Modular Interiors
          </Typography>
          <Typography
            as="h1"
            variant="hero"
            className="font-semibold tracking-normal uppercase text-inherit"
          >
            Designed around
            <br />
            you. Built for living.
          </Typography>
          <Typography
            as="p"
            variant="h3"
            className="leading-[1.6] text-inherit"
          >
            Thoughtfully crafted modular interiors that bring together
            functionality, refined aesthetics and everyday comfort.
          </Typography>
          <div className={s.actions}>
            <a className={s.button} href="#estimate">
              <Typography as="span" variant="body-xl" className="text-inherit">
                Get Free Estimate →
              </Typography>
            </a>
            <a className={s.outline} href="#solutions">
              <Typography as="span" variant="body-xl" className="text-inherit">
                Explore Our Solutions
              </Typography>
            </a>
          </div>
        </div>
        <aside>
          <Typography
            as="span"
            variant="tattva-label"
            className="block uppercase text-inherit"
          >
            Tattva Modular
          </Typography>
          <Typography
            as="h2"
            variant="tattva-title-compact"
            className="font-semibold text-inherit"
          >
            Have a project in mind?
          </Typography>
          <Typography
            as="p"
            variant="tattva-editorial-inclusion-15"
            className="text-inherit"
          >
            Let’s plan it together. Share your requirements and our team will
            help you explore the right modular solution.
          </Typography>
          <a className={s.button} href="#estimate">
            <Typography as="span" variant="body-xl" className="text-inherit">
              Get Free Estimate →
            </Typography>
          </a>
        </aside>
      </section>

      <ul className={s.benefits}>
        {BENEFITS.map(({ icon: Icon, label }) => (
          <li key={label}>
            <Icon aria-hidden="true" />
            <Typography as="span" variant="tattva-body-small" className="text-inherit">
              {label}
            </Typography>
          </li>
        ))}
      </ul>
    </>
  );
}
