import Image from "next/image";
import Typography from "@/lib/Typography";
import { ESTIMATE_INTRO } from "@/domains/getFreeEstimate/constants/estimateform";

function TickIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="#AC2A4E"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-[clamp(1px,0.2vw,4px)] size-[clamp(16px,1.4vw,22px)] shrink-0"
    >
      <path d="m3 8.5 3.2 3.2L13 4.8" />
    </svg>
  );
}

export default function EstimateInfo() {
  const { label, heading, description, points, image } = ESTIMATE_INTRO;

  return (
    <div className="flex flex-col gap-[clamp(24px,2.6vw,48px)]">
      <div className="flex flex-col gap-[clamp(12px,1.2vw,20px)]">
        <Typography variant="body-sm" as="p" className="font-manrope font-semibold uppercase text-[#AC2A4E]">
          {label}
        </Typography>

        <Typography
          variant="display-mobile"
          as="h2"
          id="estimate-form-heading"
          className="font-manrope font-medium text-[#111111]"
        >
          {heading[0]}
          <br />
          {heading[1]}
        </Typography>

        <Typography variant="body-lg" as="p" className="max-w-[34em] font-manrope font-normal text-[#706C6B]">
          {description}
        </Typography>
      </div>

      <ul>
        {points.map(({ title, description: pointDescription }) => (
          <li
            key={title}
            className="flex items-start gap-[clamp(10px,0.9vw,14px)] border-t border-[#DBD6D3] py-[clamp(14px,1.3vw,20px)]"
          >
            <TickIcon />
            <div className="flex flex-col gap-[clamp(2px,0.3vw,6px)]">
              <Typography variant="body-xl" as="h3" className="font-manrope font-medium text-[#191919]">
                {title}
              </Typography>
              <Typography variant="body-sm" as="p" className="font-manrope font-normal text-[#706C6B]">
                {pointDescription}
              </Typography>
            </div>
          </li>
        ))}
      </ul>

      <div className="relative aspect-[16/6] w-full overflow-hidden lg:mt-auto lg:aspect-auto lg:min-h-[clamp(160px,16vw,300px)] lg:flex-1">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}