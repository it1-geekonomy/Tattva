import { ABOUT_FLUID } from "@/domains/home/constants/about";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";

type AboutStatItemProps = {
  label: string;
  value: string;
  className?: string;
};

/** Label + large number (Founded / 2023). */
export default function AboutStatItem({
  label,
  value,
  className,
}: AboutStatItemProps) {
  return (
    <div
      className={cn(
        "flex w-36 shrink-0 flex-col sm:w-40 lg:w-full",
        className
      )}
    >
      <Typography
        variant="body-lg-medium"
        as="span"
        className={cn(ABOUT_FLUID.ink)}
      >
        {label}
      </Typography>
      <Typography
        variant="stat-medium"
        as="span"
        className={cn("-mt-0.5 sm:-mt-1", ABOUT_FLUID.ink)}
      >
        {value}
      </Typography>
    </div>
  );
}
