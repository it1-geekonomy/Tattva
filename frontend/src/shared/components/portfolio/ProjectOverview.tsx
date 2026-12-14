import Typography from "@/lib/Typography";

export interface ProjectOverviewSpec {
  label: string;
  value: string;
}

export interface ProjectOverviewProps {
  eyebrow: string;
  heading: string;
  description: string;
  specs: readonly ProjectOverviewSpec[];
}

/** Project overview split intro followed by a hairline divider and 5-column metadata strip. */
export default function ProjectOverview({
  eyebrow,
  heading,
  description,
  specs,
}: ProjectOverviewProps) {
  return (
    <section
      aria-labelledby="project-overview-heading"
      className="w-full bg-[#FAF7F2] px-3 py-6 text-center sm:px-6 sm:py-12 md:text-left lg:px-[6.25vw] lg:py-24"
    >
      <div className="flex w-full flex-col gap-4 sm:gap-6 lg:gap-11">
        <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-5 lg:items-start lg:gap-x-18">
          <div className="min-w-0 lg:col-span-2">
            <Typography
              as="p"
              variant="body-16"
              className="font-semibold tracking-[0.13em] text-[#AC2A4E] uppercase"
            >
              {eyebrow}
            </Typography>
            <Typography
              id="project-overview-heading"
              as="h2"
              variant="display-48"
              className="font-medium text-[#494949]"
            >
              {heading}
            </Typography>
          </div>

          <Typography
            as="p"
            variant="title-24"
            className="font-normal leading-[1.78] text-[#494949] lg:col-span-3"
          >
            {description}
          </Typography>
        </div>

        <hr className="border-t border-[#DEDAD1]" />

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-8">
          {specs.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt>
                <Typography
                  as="span"
                  variant="body-16"
                  className="block pb-1 sm:pb-2 font-semibold tracking-[0.13em] text-[#AC2A4E] uppercase"
                >
                  {label}
                </Typography>
              </dt>
              <dd>
                <Typography
                  as="span"
                  variant="h3"
                  className="block font-normal leading-normal tracking-normal text-[#494949]"
                >
                  {value}
                </Typography>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
