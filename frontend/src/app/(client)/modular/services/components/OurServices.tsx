import Typography from "@/lib/Typography";
import { ModularServiceCards } from "@/domains/modular/components/ModularServices";

export default function OurServices() {
  return (
    <section aria-labelledby="our-services-heading" className="bg-[#F5F2EC]">
      <div className="grid gap-4 px-3 py-5 text-center md:gap-8 sm:px-6 md:py-12 md:text-left md:grid-cols-2 md:gap-12 lg:px-[6.25vw] lg:py-24">
        <div className="flex flex-col items-center md:block">
          <Typography
            as="p"
            variant="overline"
            className="pb-3 text-[#910F33] md:pb-6"
          >
            Our Services
          </Typography>
          <Typography
            id="our-services-heading"
            as="h2"
            variant="heading-36"
            className="max-w-[14em] text-tattva-body"
          >
            Complete modular interiors. Thoughtfully designed. Expertly delivered.
          </Typography>
        </div>
        <Typography
          as="p"
          variant="body-18"
          className="text-[#808080] md:pt-10"
        >
          From kitchens and wardrobes to intelligent storage and complete custom
          interiors, we create spaces that balance functionality, refined
          aesthetics and everyday comfort. Every solution is designed around your
          home, your routines and the way you live.
        </Typography>
      </div>

      <ModularServiceCards
        titleVariant="title-28"
        titleClassName="text-inherit"
        descriptionVariant="body-16"
        descriptionClassName="text-white sm:pt-3 pb-2"
      />
    </section>
  );
}
