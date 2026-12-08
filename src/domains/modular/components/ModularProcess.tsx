import {
  CheckCheck,
  Factory,
  MessageSquare,
  Palette,
  PencilRuler,
} from "lucide-react";
import Typography from "@/lib/Typography";
import { steps } from "../constants/home";
import s from "../modular.module.css";

const PROCESS_ICONS = [
  MessageSquare,
  PencilRuler,
  Palette,
  Factory,
  CheckCheck,
] as const;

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
        {steps.map(([name, copy], i) => {
          const Icon = PROCESS_ICONS[i];
          return (
            <li key={name}>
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
                {name}
              </Typography>
              <Typography
                as="p"
                variant="tattva-editorial-draft-pricing-disclaimer-13"
                className="text-[#dfc6ce]"
              >
                {copy}
              </Typography>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
