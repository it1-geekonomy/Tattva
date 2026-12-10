import Image from "next/image";
import { MapPin } from "lucide-react";
import Typography from "@/lib/Typography";
import s from "../modular.module.css";

export default function ModularShowroom() {
  return (
    <section className={s.showroom}>
      <div className={s.wrap}>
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
            variant="tattva-editorial-section-eyebrow-12"
            className="block uppercase text-[#b5a99a]"
          >
            Experience Centre
          </Typography>
          <Typography
            as="h2"
            variant="tattva-heading-compact"
            className="text-inherit"
          >
            Experience It Firsthand
          </Typography>
          <Typography as="p" variant="tattva-body-small" className="text-inherit">
            Explore materials, finishes and modular setups in person. Discover
            the details, compare options and get guidance for your space.
          </Typography>
          <Typography
            as="p"
            variant="tattva-editorial-inclusion-15"
            className="text-inherit"
          >
            <MapPin aria-hidden="true" /> Visit our showroom for a guided
            walkthrough
          </Typography>
          <a className={s.outline} href="#estimate">
            <Typography as="span" variant="body-xl" className="text-inherit">
              Visit Our Experience Centre →
            </Typography>
          </a>
        </div>
      </div>
    </section>
  );
}
