"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export default function ProjectGallery({ images, title }: { images: string[]; title: string }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const startX = useRef<number | null>(null);
  const dragged = useRef(false);
  const [perView, setPerView] = useState(images.length);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const maxIndex = Math.max(images.length - perView, 0);
  const current = Math.min(index, maxIndex);

  const move = (direction: 1 | -1) =>
    setIndex((i) => Math.max(0, Math.min(Math.min(i, maxIndex) + direction, maxIndex)));

  // Grid from 768px, 2 slides from 640px, 1 slide below
  useEffect(() => {
    const sm = window.matchMedia("(min-width: 640px)");
    const md = window.matchMedia("(min-width: 768px)");
    const update = () => setPerView(md.matches ? images.length : sm.matches ? 2 : 1);
    update();
    sm.addEventListener("change", update);
    md.addEventListener("change", update);
    return () => {
      sm.removeEventListener("change", update);
      md.removeEventListener("change", update);
    };
  }, [images.length]);

  // Open the popup and lock page scroll while it is open
  useEffect(() => {
    if (selected === null) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    dialogRef.current?.showModal();
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [selected]);

  // One horizontal trackpad gesture moves one slide
  const locked = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || maxIndex === 0) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => (locked.current = false), 200);
      if (locked.current || Math.abs(e.deltaX) < 10) return;
      locked.current = true;
      const step = e.deltaX > 0 ? 1 : -1;
      setIndex((i) => Math.max(0, Math.min(i + step, maxIndex)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [maxIndex]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    startX.current = e.clientX;
    dragged.current = false;
  };

  // Capture the pointer only once it is a drag, so normal clicks still work
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (startX.current === null || e.buttons === 0) return;
    if (!dragged.current && Math.abs(e.clientX - startX.current) > 10) {
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    const distance = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1);
  };

  const openImage = (e: MouseEvent, i: number) => {
    // detail is 0 for keyboard clicks
    if (dragged.current && e.detail !== 0) return;
    setSelected(i);
  };

  const arrowClass = "shrink-0 text-[#000000] disabled:opacity-30 md:hidden";
  const iconClass = "size-[clamp(24px,5vw,36px)]";

  return (
    <>
      <div className="mx-auto flex items-center gap-[clamp(4px,1vw,12px)] max-sm:max-w-[clamp(260px,80vw,360px)]">
        <button type="button" aria-label="Previous image" onClick={() => move(-1)} disabled={current === 0} className={arrowClass}>
          <ChevronLeft className={iconClass} />
        </button>

        <div
          ref={viewportRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (startX.current = null)}
          className="min-w-0 flex-1 touch-pan-y select-none overflow-hidden [--gap:clamp(12px,1.4vw,28px)]"
        >
          <ul
            style={{ "--i": current } as CSSProperties}
            className="flex items-center gap-[var(--gap)] transition-transform duration-500 ease-out [transform:translateX(calc(var(--i)*-1*(100%_+_var(--gap))))] sm:[transform:translateX(calc(var(--i)*-0.5*(100%_+_var(--gap))))] md:grid md:grid-cols-3 md:[transform:none]"
          >
            {images.map((src, i) => (
              <li key={src} className="shrink-0 basis-full sm:basis-[calc((100%_-_var(--gap))/2)]">
                <button
                  type="button"
                  aria-label={`Open gallery image ${i + 1}`}
                  onClick={(e) => openImage(e, i)}
                  className="block w-full cursor-pointer"
                >
                  <Image
                    src={src}
                    alt={`${title} gallery image ${i + 1}`}
                    width={0}
                    height={0}
                    draggable={false}
                    sizes="(min-width: 768px) 30vw, (min-width: 640px) 45vw, 360px"
                    className="h-auto w-full"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <button type="button" aria-label="Next image" onClick={() => move(1)} disabled={current === maxIndex} className={arrowClass}>
          <ChevronRight className={iconClass} />
        </button>
      </div>

      {selected !== null && (
  <dialog
    ref={dialogRef}
    aria-label={`${title} image preview`}
    onClose={() => setSelected(null)}
    className="fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none touch-none items-center justify-center overflow-hidden overscroll-contain bg-[#000000]/50 p-0 backdrop-blur-md backdrop:bg-transparent"
  >
    {/* Shrinks to the image size, so the X is positioned on the image */}
    <div className="relative w-fit">
      <Image
        src={images[selected]}
        alt={`${title} gallery image ${selected + 1}`}
        width={0}
        height={0}
        sizes="100vw"
        className="block h-auto max-h-[calc(100dvh_-_clamp(32px,10vw,160px))] w-auto max-w-[calc(100vw_-_clamp(32px,10vw,160px))]"
      />
      <button
        type="button"
        aria-label="Close image"
        onClick={() => dialogRef.current?.close()}
        className="absolute right-[clamp(8px,1vw,16px)] top-[clamp(8px,1vw,16px)] text-[#FFFFFF] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
      >
        <X className="size-[clamp(24px,2.4vw,36px)]" />
      </button>
    </div>
  </dialog>
)}
    </>
  );
}