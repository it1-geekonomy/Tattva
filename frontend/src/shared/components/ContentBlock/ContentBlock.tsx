import Typography from "@/lib/Typography";

export interface ContentBlockData {
  eyebrow: string;
  heading: string;
  /** One paragraph, or several paragraphs shown with space between them. */
  body: string | string[];
}

interface ContentBlockProps extends ContentBlockData {
  /** Centre the text on phones and tablets; left-aligned from lg. */
  centerOnMobile?: boolean;
  /** With centerOnMobile: keep the paragraphs left-aligned (eyebrow + heading stay centred). */
  bodyLeft?: boolean;
}

/** Eyebrow, section heading and a full-width paragraph. */
export default function ContentBlock({
  eyebrow,
  heading,
  body,
  centerOnMobile = false,
  bodyLeft = false,
}: ContentBlockProps) {
  const align = centerOnMobile ? "text-center lg:text-left" : "text-left";
  const bodyAlign = bodyLeft ? "text-left" : align;

  return (
    <div className="flex w-full flex-col gap-4 lg:gap-8">
      <div className="flex flex-col gap-3 lg:gap-5">
        <Typography variant="body-lg" className={`${align} font-medium text-[#AC2A4E] uppercase`}>
          {eyebrow}
        </Typography>
        <Typography variant="section" as="h2" className={`${align} font-medium text-[#0B0B0B]`}>
          {heading}
        </Typography>
      </div>
      <div className="flex flex-col gap-6">
        {(Array.isArray(body) ? body : [body]).map((paragraph) => (
          <Typography key={paragraph} variant="h3" as="p" className={`${bodyAlign} font-medium text-[#313131]`}>
            {paragraph}
          </Typography>
        ))}
      </div>
    </div>
  );
}
