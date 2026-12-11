import Image from "next/image";
import Typography from "@/lib/Typography";
import { services } from "../const/ourservices";

export default function OurServices() {
  return (
    <section aria-labelledby="our-services-heading" className="bg-[#F5F2EC]">
      <div className="grid gap-8 px-3 py-12 sm:px-6 md:grid-cols-2 md:gap-12 lg:px-[6.25vw] lg:py-24">
        <div>
          <Typography
            as="p"
            variant="overline"
            className="pb-6 text-[#910F33]"
          >
            Our Services
          </Typography>
          <Typography
            id="our-services-heading"
            as="h2"
            variant="display-xl"
            className="font-normal text-tattva-body"
          >
            Complete modular interiors.
            <br />
            Thoughtfully designed.
            <br />
            Expertly delivered.
          </Typography>
        </div>
        <Typography
          as="p"
          variant="body-xl"
          className="text-[#808080] md:pt-10"
        >
          From kitchens and wardrobes to intelligent storage and complete custom
          interiors, we create spaces that balance functionality, refined
          aesthetics and everyday comfort. Every solution is designed around your
          home, your routines and the way you live.
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-1 bg-white md:grid-cols-2">
        {services.map(({ title, description, image, alt }) => (
          <article
            key={title}
            className="relative isolate flex min-h-64 min-w-0 items-end overflow-hidden bg-tattva-ink lg:aspect-2/1"
          >
            <Image
              src={image}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="relative z-10 min-w-0 w-full flex-1 px-6 py-8 text-right wrap-break-word lg:px-16 lg:py-12">
              <Typography
                as="h3"
                variant="h1"
                className="pb-4 font-normal text-white"
              >
                {title}
              </Typography>
              <Typography as="p" variant="body-lg" className="text-white">
                {description}
              </Typography>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
