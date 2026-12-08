import Image from "next/image";
import Typography from "@/lib/Typography";

export interface InfoStat {
  label: string;
  value: string;
  icon: { src: string; alt: string };
}

/** Icon + label + bold value, 2 per row on phones and one row from 1024px. */
export default function InfoStatList({ stats }: { stats: InfoStat[] }) {
  return (
    <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-8 lg:flex lg:justify-between">
      {stats.map(({ label, value, icon }) => (
        <div key={label} className="flex items-center gap-4 lg:gap-7">
          <div className="relative size-9 shrink-0 lg:size-13">
            <Image src={icon.src} alt={icon.alt} fill sizes="52px" className="object-contain" />
          </div>
          <div className="flex flex-col gap-1.5">
            <dt>
              <Typography variant="h3" as="span" className="text-left font-medium text-[#313131]">
                {label}
              </Typography>
            </dt>
            <dd>
              <Typography variant="h3" as="span" className="text-left font-bold text-[#313131]">
                {value}
              </Typography>
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
