import Typography from "@/lib/Typography";
import { steps } from "../const/process";

export default function ServicesProcess() {
  return (
    <section
      aria-label="Our design process"
      className="bg-white px-3 py-12 sm:px-6 lg:px-[6.25vw] lg:py-24"
    >
      <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
        {steps.map(({ number, title, description }) => (
          <li
            key={number}
            className="border-t border-[#E5E1DC] px-6 pt-6 pb-6 transition-colors duration-300 hover:bg-[#EAE5DC]"
          >
            <Typography
              as="p"
              variant="display-2xl"
              className="pb-6 text-[#910F33]"
            >
              {number}
            </Typography>
            <Typography
              as="h2"
              variant="h2"
              className="pb-6 font-normal text-tattva-body"
            >
              {title}
            </Typography>
            <Typography
              as="p"
              variant="body-lg"
              className="text-[#808080]"
            >
              {description}
            </Typography>
          </li>
        ))}
      </ol>
    </section>
  );
}
