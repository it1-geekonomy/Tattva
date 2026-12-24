import Image from "next/image";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import type { HeroPanel } from "@/domains/home/constants/hero";

type HeroPanelCardProps = {
  panel: HeroPanel;
  index: number;
  hovered: boolean;
  /** Keep category badge visible (mobile/tablet masonry). */
  labelVisible?: boolean;
  priority?: boolean;
  sizes: string;
  className?: string;
  onHoverChange?: (index: number | null) => void;
};

export default function HeroPanelCard({
  panel,
  index,
  hovered,
  labelVisible = false,
  priority,
  sizes,
  className,
  onHoverChange,
}: HeroPanelCardProps) {
  const showLabel = hovered || labelVisible;

  return (
    <div
      data-hero-panel={index}
      className={cn(
        "cursor-pointer",
        className,
        hovered && "z-20"
      )}
      onMouseEnter={() => onHoverChange?.(index)}
      onMouseLeave={() => onHoverChange?.(null)}
    >
      <div className="absolute inset-0 size-full overflow-hidden">
        <Image
          src={panel.src}
          alt={panel.alt}
          fill
          sizes={sizes}
          className="pointer-events-none object-cover"
          priority={priority}
        />
        <span
          className={cn(
            "pointer-events-none absolute inset-0 bg-black/20 transition-[background-color] duration-300 ease-in-out motion-reduce:transition-none",
            hovered && "bg-black/[0.12]"
          )}
          aria-hidden
        />
        <span
          className={cn(
            "pointer-events-none absolute bottom-[4.17%] left-1/2 z-[3] box-border flex h-auto -translate-x-1/2 items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap bg-black font-sans font-[450] uppercase tracking-[-0.02em] text-white shadow-[0_0.25rem_0.75rem_rgba(0,0,0,0.35)] transition-[opacity,visibility,transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            labelVisible
              ? // always compact
                "w-auto max-w-[calc(100%-1rem)] px-2.5 py-1.5"
              : // below 768px: compact (body-sm) | md and up: original desktop badge
                "w-auto max-w-[calc(100%-0.5rem)] px-1.5 py-1 md:w-[11.25rem] md:max-w-[calc(100%-0.75rem)] md:overflow-visible md:p-2.5",
            showLabel
              ? "visible translate-y-0 opacity-100 shadow-[0_0.375rem_1.125rem_rgba(0,0,0,0.45)]"
              : "invisible translate-y-1.5 opacity-0"
          )}
          aria-hidden
        >
          <Typography
            variant="body-sm"
            as="span"
            className={cn(
              "block max-w-full text-center uppercase tracking-[-0.02em] text-white",
              !labelVisible && "md:max-w-none md:overflow-visible md:text-2xl md:leading-[2.0625rem]"
            )}
          >
            {panel.label}
          </Typography>
        </span>
      </div>
    </div>
  );
}