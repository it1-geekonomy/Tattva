import type { LucideIcon } from "lucide-react";
import {
  CheckCheck,
  Factory,
  MessageSquare,
  Palette,
  PencilRuler,
} from "lucide-react";
import Typography from "@/lib/Typography";
import { steps, type ProcessStep } from "../constants/home";
import s from "../modular.module.css";

const PROCESS_ICONS: Record<ProcessStep["id"], LucideIcon> = {
  consultation: MessageSquare,
  design: PencilRuler,
  materials: Palette,
  manufacturing: Factory,
  installation: CheckCheck,
};

export default function ModularProcess() {
  return (
    <section id="process" className={s.process}>
      <div className={s.wrap}>
        <Typography
          as="span"
          variant="tattva-label"
          className="block uppercase text-inherit"
        >
          Our Process
        </Typography>
        <Typography
          as="h2"
          variant="tattva-display-mobile"
          className="font-bold leading-[1.12] tracking-[-0.88px] text-inherit"
        >
          A Simple, Seamless Journey
        </Typography>
      </div>
      <ol>
        {steps.map(({ id, title, description }, i) => {
          const Icon = PROCESS_ICONS[id];
          return (
            <li key={id}>
              <span className={s.stepIcon}>
                <Icon aria-hidden="true" strokeWidth={1.5} />
              </span>
              <Typography
                as="span"
                variant="tattva-label"
                className="block uppercase text-white/75"
              >
                0{i + 1}
              </Typography>
              <Typography
                as="h3"
                variant="tattva-body-small"
                className="font-semibold text-white"
              >
                {title}
              </Typography>
              <Typography
                as="p"
                variant="tattva-editorial-draft-pricing-disclaimer-13"
                className="text-[#dfc6ce]"
              >
                {description}
              </Typography>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
