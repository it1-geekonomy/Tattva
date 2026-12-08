import { WORDMARK_LETTERS } from "@/shared/constants/footer";

export function FooterWordmark({
  src,
  className = "",
}: {
  src: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex w-full flex-col bg-[length:100%_auto] bg-[position:center_bottom] bg-no-repeat ${className}`}
      style={{ backgroundImage: `url('${src}')` }}
    >
      <div className="pointer-events-none absolute inset-x-0 -top-0.5 z-20 h-0.5 bg-black" />
      {/* Top Section: Blurred overlay with transparent text cutout */}
      <div className="relative h-[14vw] w-full overflow-hidden sm:h-[9.42vw]">
        <div className="absolute inset-0 -bottom-1 backdrop-blur-[0.3rem]" />
        <div className="absolute inset-0 flex items-end justify-center bg-black mix-blend-multiply sm:justify-start sm:pl-[6.25%]">
          <div className="translate-y-[20%] scale-x-[1.20] text-[21vw] font-bold leading-none tracking-[-0.030em] text-white sm:scale-x-100 sm:text-[14vw]">
            {WORDMARK_LETTERS.map(({ char, className }, i) => (
              <span key={i} className={className}>
                {char}
              </span>
            ))}
          </div>
        </div>
      </div>
      {/* Bottom Section: Empty div that lets the unblurred clear background image show through */}
      <div className="h-[42vw] w-full sm:h-[max(5rem,10.4vw)]" />
    </div>
  );
}
