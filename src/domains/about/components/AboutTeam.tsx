import Image from "next/image";
import Typography from "@/lib/Typography";
import { ABOUT_TEAM } from "@/domains/about/constants/team";
import TeamCarousel from "./TeamCarousel";

const { label, heading, description, image, features, coreHeading, members } = ABOUT_TEAM;

export default function AboutTeam() {
  return (
    <section
      aria-labelledby="about-team-heading"
      className="w-full px-[clamp(20px,6.04vw,116px)] pt-[clamp(48px,5vw,96px)] lg:pt-[clamp(128px,10vw,200px)]"
    >
      {/* Header: full width below 768px, side by side from md */}
      <div className="flex flex-col gap-[clamp(16px,2vw,32px)] md:flex-row md:items-end md:justify-between">
        <div className="flex w-full flex-col gap-[clamp(8px,0.8vw,16px)] md:w-auto">
          <Typography variant="body-lg" as="p" className="font-manrope font-medium text-[#AC2A4E]">
            {label}
          </Typography>
          <Typography
            variant="h1"
            as="h2"
            id="about-team-heading"
            className="font-manrope font-medium !leading-[1.5] text-[#000000] md:max-w-[17ch]"
          >
            {heading}
          </Typography>
        </div>

        <div className="w-full border-[#000000]/39 md:w-[45%] md:shrink-0 md:border-l md:py-[clamp(4px,0.4vw,8px)] md:pl-[clamp(16px,1.8vw,36px)] lg:w-[38%] xl:w-[30%]">
          <Typography
            variant="body-lg"
            as="p"
            className="font-manrope font-medium text-[#313131] md:max-w-[42ch]"
          >
            {description}
          </Typography>
        </div>
      </div>

      {/* Team photo */}
      <div className="relative mt-[clamp(24px,4vw,80px)] aspect-[71/26] w-full overflow-hidden rounded-[clamp(4px,0.4vw,8px)]">
        <Image src={image.src} alt={image.alt} fill sizes="100vw" className="object-cover" />
      </div>

      {/* Features: 1 col, then 2 cols (3rd centered), then 3 in a row */}
      <ul className="mt-[clamp(32px,7vw,134px)] grid grid-cols-1 gap-x-[clamp(16px,3vw,48px)] gap-y-[clamp(24px,4vw,48px)] sm:grid-cols-2 lg:grid-cols-[repeat(3,auto)] lg:justify-between">
        {features.map((feature) => (
          <li
            key={feature.title}
            className="flex w-full max-w-[clamp(280px,85vw,340px)] items-start gap-[clamp(12px,1.2vw,24px)] justify-self-center sm:flex-col sm:items-center sm:text-center md:flex-row md:items-start md:text-left sm:max-lg:[&:nth-child(3)]:col-span-2 lg:w-auto lg:max-w-none lg:items-center"
          >
            <div className="flex size-[clamp(40px,3.8vw,72px)] shrink-0 items-center justify-center rounded-[clamp(4px,0.4vw,8px)] bg-[#F5E9E5]">
              <Image
                src={feature.icon}
                alt=""
                width={34}
                height={34}
                className="size-[clamp(20px,1.8vw,34px)] object-contain"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-[clamp(4px,0.4vw,8px)]">
              <Typography variant="h2" as="h3" className="font-manrope font-bold text-[#000000]">
                {feature.title}
              </Typography>
              <Typography
                variant="body-lg"
                as="p"
                className="max-w-[19ch] font-manrope font-medium text-[#737373] sm:max-md:mx-auto"
              >
                {feature.description}
              </Typography>
            </div>
          </li>
        ))}
      </ul>

      <TeamCarousel title={coreHeading} members={members} />
    </section>
  );
}