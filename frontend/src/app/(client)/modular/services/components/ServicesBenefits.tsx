import Typography from "@/lib/Typography";
import { servicesBenefits } from "../const/servicesbenefits";

export default function ServicesBenefits() {
  return (
    <section
      aria-label="Service benefits"
      className="bg-[#EAE4DA] px-3 py-6 sm:py-12 sm:px-6 lg:px-[6.25vw]"
    >
      <ol className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 md:grid-cols-4 lg:gap-x-12">
        {servicesBenefits.map(({ number, title }) => (
          <li key={number}>
            <Typography as="p" variant="overline" className="pb-2 text-[#910F33]">
              {number}
            </Typography>
            <Typography
              as="h3"
              variant="h2"
              className="font-medium tracking-normal text-[#292B25]"
            >
              {title}
            </Typography>
          </li>
        ))}
      </ol>
    </section>
  );
}
