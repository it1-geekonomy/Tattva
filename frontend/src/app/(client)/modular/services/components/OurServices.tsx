import Image from "next/image";
import Link from "next/link";
import Typography from "@/lib/Typography";
import { services } from "../const/ourservices";

export default function OurServices() {
  return (
    <section aria-labelledby="our-services-heading" className="bg-[#F5F2EC]">
      <div className="grid gap-4 px-3 py-5 text-center md:gap-8 sm:px-6 md:py-12 md:text-left md:grid-cols-2 md:gap-12 lg:px-[6.25vw] lg:py-24">
        <div>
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
            className="text-tattva-body"
          >
            <span className="block">Complete modular interiors.</span>
            <span className="block">Thoughtfully designed.</span>
            <span className="block">Expertly delivered.</span>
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

      <div className="grid grid-cols-1 gap-1 bg-white md:grid-cols-2">
        {services.map(({ title, description, image, alt, href }) => (
          <Link
            key={href}
            href={href}
            aria-label={title}
            className="group relative isolate flex min-h-64 min-w-0 items-end overflow-hidden bg-tattva-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white lg:aspect-2/1"
          >
            <Image
              src={image}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-105"
            />
            <div className="relative z-10 min-w-0 w-full flex-1 px-6 py-8 text-right wrap-break-word lg:px-16 lg:py-12">
              <Typography
                as="h3"
                variant="title-28"
                className="pb-2 text-white sm:pb-4"
              >
                {title}
              </Typography>
              <Typography as="p" variant="body-16" className="text-white">
                {description}
              </Typography>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
