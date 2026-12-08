import Image from "next/image";
import Typography from "@/lib/Typography";
import { ABOUT_RESULTS } from "@/domains/about/constants/stats";
import CountUp from "./counteranimation";

const { heading, description, image, stats } = ABOUT_RESULTS;

export default function AboutResults() {
  return (
    <section
      aria-labelledby="about-results-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] pt-[clamp(48px,5vw,96px)] lg:pt-[clamp(96px,8vw,160px)]"
    >
      {/* Stacked: heading, description, image. Desktop: image left, text right. */}
      <div className="grid gap-y-[clamp(16px,2vw,32px)] lg:grid-cols-[950fr_630fr] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(32px,5.2vw,100px)]">
        <Typography
          variant="display-xl"
          as="h2"
          id="about-results-heading"
          className="font-manrope text-balance text-center font-medium text-[#000000] md:text-left lg:col-start-2 lg:row-start-1"
        >
          {heading}
        </Typography>

        <Typography
          variant="h3"
          as="p"
          className="font-manrope text-center font-medium leading-[1.6] text-[#313131] md:text-left lg:col-start-2 lg:row-start-2 lg:self-end"
        >
          {description}
        </Typography>

        <div className="relative mt-[clamp(8px,2vw,16px)] h-[clamp(160px,40vw,320px)] w-full overflow-hidden lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-full lg:min-h-[clamp(240px,17vw,324px)]">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>

      {/* Subgrid keeps values, titles and descriptions aligned across each row */}
<ul className="mt-[clamp(40px,10vw,200px)] grid grid-cols-1 gap-x-[clamp(24px,5vw,96px)] gap-y-[clamp(32px,4vw,48px)] text-center sm:grid-cols-2 md:text-left lg:grid-cols-4">
            {stats.map((stat) => (
          <li key={stat.title} className="row-span-3 grid grid-rows-subgrid gap-y-[clamp(8px,1vw,16px)]">
            <Typography variant="stat" className="font-manrope font-semibold text-[#000000]">
              <CountUp value={stat.value} suffix={stat.suffix} />
            </Typography>
            <Typography variant="h2" as="h3" className="font-manrope font-medium text-[#000000]">
              {stat.title}
            </Typography>
          <Typography variant="body-lg" className="font-manrope font-medium text-[#313131] max-sm:mx-auto max-sm:max-w-[420px] max-sm:text-balance">
  {stat.description}
</Typography>
          </li>
        ))}
      </ul>
    </section>
  );
}