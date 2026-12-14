"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Play } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import { MODULAR_OUTLINE, MODULAR_WRAP } from "../constants/styles";

const SHOWROOM_VIDEO_SRC =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export default function ModularShowroom() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section className="bg-[#292a27] py-9 text-white md:py-[5vw]">
      <div
        className={cn(
          MODULAR_WRAP,
          "grid grid-cols-1 items-center gap-8 md:grid-cols-[1.55fr_1fr] md:gap-[3vw]"
        )}
      >
        <div className="relative aspect-[824/548] w-full overflow-hidden bg-black">
          {isPlaying ? (
            <video
              src={SHOWROOM_VIDEO_SRC}
              poster="/images/modular/showroom.webp"
              controls
              autoPlay
              playsInline
              className="size-full object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label="Play Experience Centre walkthrough video"
              className="group relative block size-full cursor-pointer text-left"
            >
              <Image
                src="/images/modular/showroom.webp"
                fill
                alt="Material samples at the Tattva experience centre"
                sizes="(max-width: 48rem) 92vw, 43vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-black/15 transition-colors group-hover:bg-black/25"
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-[#292a27] shadow-lg backdrop-blur-xs transition-transform duration-200 group-hover:scale-105 md:size-16"
              >
                <Play className="ml-0.5 size-6 fill-current" />
              </span>
            </button>
          )}
        </div>

        <div className="text-center md:text-left">
          <Typography
            as="span"
            variant="eyebrow-12"
            className="mb-[1.2em] block text-[#b5a99a] uppercase"
          >
            Experience Centre
          </Typography>
          <Typography as="h2" variant="heading-36" className="text-inherit">
            Experience It Firsthand
          </Typography>
          <Typography
            as="p"
            variant="body-16"
            className="mx-auto my-[1.5em] max-w-md text-[#d1cbc2] md:mx-0"
          >
            Explore materials, finishes and modular setups in person. Discover
            the details, compare options and get guidance for your space.
          </Typography>
          <Typography
            as="p"
            variant="body-15"
            className="mx-auto my-[1.5em] max-w-md text-[#d1cbc2] md:mx-0"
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
