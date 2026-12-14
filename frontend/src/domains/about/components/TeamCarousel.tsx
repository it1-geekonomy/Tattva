"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Typography from "@/lib/Typography";

type Member = { name: string; role: string; image: string };

export default function TeamCarousel({ title, members }: { title: string; members: Member[] }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const [perView, setPerView] = useState(4);
  const [index, setIndex] = useState(0);

  const maxIndex = Math.max(members.length - perView, 0);
  const current = Math.min(index, maxIndex);
  const overflow = maxIndex > 0;

  const move = useCallback(
    (direction: 1 | -1) => {
      setIndex((i) => Math.max(0, Math.min(Math.min(i, maxIndex) + direction, maxIndex)));
    },
    [maxIndex]
  );

  // 1 card below 640px, 2 below 1024px, 4 from 1024px
  useEffect(() => {
    const sm = window.matchMedia("(min-width: 640px)");
    const lg = window.matchMedia("(min-width: 1024px)");
    const update = () => setPerView(lg.matches ? 4 : sm.matches ? 2 : 1);

    update();
    sm.addEventListener("change", update);
    lg.addEventListener("change", update);
    return () => {
      sm.removeEventListener("change", update);
      lg.removeEventListener("change", update);
    };
  }, []);

  // Trackpad: one gesture (including its momentum) moves one card
  const locked = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !overflow) return;

    const onWheel = (e: WheelEvent) => {
      // Leave vertical page scrolling alone
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();

      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => (locked.current = false), 200);

      if (locked.current || Math.abs(e.deltaX) < 10) return;
      locked.current = true;
      move(e.deltaX > 0 ? 1 : -1);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [move, overflow]);

  // Touch swipe and mouse drag
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    startX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    const distance = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1);
  };

  const arrowClass = "shrink-0 text-[#000000] disabled:opacity-30";
  const iconClass = "size-[clamp(24px,2.4vw,40px)]";

  return (
    <div className="mt-[clamp(40px,7vw,134px)]">
      <Typography variant="title-28" as="h2" className="font-manrope font-medium text-[#000000] max-sm:text-center">
        {title}
      </Typography>

      <div className="mx-auto mt-[clamp(20px,3vw,56px)] flex w-full max-w-[clamp(300px,90vw,384px)] items-center gap-[clamp(4px,1vw,16px)] max-sm:max-w-[280px] sm:max-w-[clamp(560px,85vw,720px)] lg:max-w-none">
        {overflow && (
          <button
            type="button"
            aria-label="Previous team member"
            onClick={() => move(-1)}
            disabled={current === 0}
            className={arrowClass}
          >
            <ChevronLeft className={iconClass} />
          </button>
        )}

        <div
          ref={viewportRef}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (startX.current = null)}
          className="min-w-0 flex-1 touch-pan-y select-none overflow-hidden [--gap:clamp(12px,1.4vw,28px)]"
        >
          <ul
            className="flex gap-[var(--gap)] transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(calc(${-current} * (100% + var(--gap)) / ${perView}))`,
            }}
          >
            {members.map((member) => (
              <li
                key={member.name}
                className="relative aspect-[169/209] shrink-0 basis-full overflow-hidden rounded sm:basis-[calc((100%-var(--gap))/2)] lg:basis-[calc((100%-3*var(--gap))/4)]"
              >
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  draggable={false}
                  sizes="(min-width: 1024px) 22vw, 384px"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-[#FFFFFF]/10 px-[clamp(12px,1.7vw,32px)] py-[clamp(8px,1vw,20px)] backdrop-blur-md">
                  <Typography variant="h2" as="h3" className="font-manrope font-semibold text-[#FFFFFF]">
                    {member.name}
                  </Typography>
                  <Typography variant="body-lg" as="p" className="font-manrope font-light text-[#FFFFFF]">
                    {member.role}
                  </Typography>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {overflow && (
          <button
            type="button"
            aria-label="Next team member"
            onClick={() => move(1)}
            disabled={current === maxIndex}
            className={arrowClass}
          >
            <ChevronRight className={iconClass} />
          </button>
        )}
      </div>
    </div>
  );
}