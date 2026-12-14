import Typography from "@/lib/Typography";
import { servicesBenefits } from "../const/servicesbenefits";

export default function ServicesBenefits() {
  return (
    <section
      aria-label="Service benefits"
      className="flex justify-center bg-[#EAE4DA] px-3 py-6 sm:block sm:px-6 sm:py-12 lg:px-[6.25vw]"
    >
      <ol className="grid w-fit max-w-full grid-cols-1 gap-x-8 gap-y-6 text-left sm:w-full sm:grid-cols-2 md:grid-cols-4 lg:gap-x-12">
        {servicesBenefits.map(({ number, title }) => (
          <li key={number}>
            <Typography
              as="p"
              variant="overline"
              className="pb-1 text-[#910F33] sm:pb-2"
            >
              {number}
            </Typography>
            <Typography
              as="h3"
              variant="title-24"
              className="text-[#292B25]"
            >
              {title}
            </Typography>
          </li>
        ))}
      </ol>
    </section>
  );
}
