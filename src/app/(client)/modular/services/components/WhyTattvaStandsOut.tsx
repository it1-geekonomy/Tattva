import Typography from "@/lib/Typography";

export default function WhyTattvaStandsOut() {
  return (
    <section
      aria-labelledby="why-tattva-heading"
      className="flex flex-col items-center bg-white px-3 py-12 text-center sm:px-6 lg:px-[6.25vw] lg:py-30"
    >
      <div className="w-full max-w-[60rem]">
        <Typography
          as="p"
          variant="overline"
          className="pb-4 sm:pb-8 text-[#910F33]"
        >
          THOUGHTFUL DESIGN. EVERYDAY COMFORT.
        </Typography>
        <Typography
          id="why-tattva-heading"
          as="h2"
          variant="display-heading"
          className="pb-4 sm:pb-8 tracking-normal text-[#292B25]"
        >
          Why Tattva stands out
        </Typography>
        <Typography
          as="p"
          variant="body-xl"
          className="tracking-normal text-[#77776F]"
        >
          A considered design is only the beginning. We bring planning, material
          selection, manufacturing and installation together, so every detail
          feels connected — from the first conversation to the finished space.
        </Typography>
      </div>
    </section>
  );
}
