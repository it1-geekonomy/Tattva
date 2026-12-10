import Image from "next/image";
import { MapPin } from "lucide-react";
import Typography from "@/lib/Typography";
import { MODULAR_OUTLINE, MODULAR_WRAP } from "../constants/styles";

export default function ModularShowroom() {
  return (
    <section className="bg-[#292a27] py-14 text-white md:py-[6.65vw]">
      <div
        className={`${MODULAR_WRAP} grid grid-cols-1 items-center gap-8 md:grid-cols-[1.55fr_1fr] md:gap-[3vw]`}
      >
        <Image
          src="/images/modular/showroom.webp"
          width={824}
          height={548}
          alt="Material samples at the Tattva experience centre"
          sizes="(max-width: 48rem) 92vw, 43vw"
        />
        <div>
          <Typography
            as="span"
            variant="eyebrow-12"
            className="mb-[1.2em] block text-[#b5a99a] uppercase"
          >
            Experience Centre
          </Typography>
          <Typography
            as="h2"
            variant="heading-36"
            className="text-inherit"
          >
            Experience It Firsthand
          </Typography>
          <Typography
            as="p"
            variant="body-16"
            className="my-[1.5em] max-w-[29rem] text-[#d1cbc2]"
          >
            Explore materials, finishes and modular setups in person. Discover
            the details, compare options and get guidance for your space.
          </Typography>
          <Typography
            as="p"
            variant="body-15"
            className="my-[1.5em] max-w-[29rem] text-[#d1cbc2]"
          >
            <MapPin
              aria-hidden="true"
              className="mr-[0.5em] inline size-[1.1em]"
            />{" "}
            Visit our showroom for a guided walkthrough
          </Typography>
          <a className={MODULAR_OUTLINE} href="#estimate">
            <Typography as="span" variant="body-xl" className="text-inherit">
              Visit Our Experience Centre →
            </Typography>
          </a>
        </div>
      </div>
    </section>
  );
}
