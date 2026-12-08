import Typography from "@/lib/Typography";

export interface ContentBlockData {
  eyebrow: string;
  heading: string;
  body: string;
}

/** Eyebrow, section heading and a full-width paragraph. */
export default function ContentBlock({ eyebrow, heading, body }: ContentBlockData) {
  return (
    <div className="flex w-full flex-col gap-6 lg:gap-8">
      <div className="flex flex-col gap-3 lg:gap-5">
        <Typography variant="body-lg" className="text-left font-medium text-[#AC2A4E] uppercase">
          {eyebrow}
        </Typography>
        <Typography variant="section" as="h2" className="text-left font-medium text-[#0B0B0B]">
          {heading}
        </Typography>
      </div>
      <Typography variant="h3" as="p" className="text-left font-medium text-[#313131]">
        {body}
      </Typography>
    </div>
  );
}
