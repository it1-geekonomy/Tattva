import { selectHomeCategory } from "@/lib/home-category";
import { CATEGORIES, type Category } from "@/shared/constants/category";
import Typography from "@/lib/Typography";

export function CategoryToggle({
  category,
  className,
  menuOpen,
  variant = "light",
}: {
  category: Category;
  className: string;
  menuOpen?: boolean;
  variant?: "light" | "dark";
}) {
  const isDark = variant === "dark";

  return (
    <div
      className={`flex items-center border p-1 ${
        isDark ? "border-white/75" : "border-[#3A2E31]"
      } ${className} ${
        menuOpen === undefined
          ? ""
          : `transition-[translate,opacity] motion-reduce:transition-none ${
              menuOpen
                ? "translate-y-0 opacity-100 duration-[460ms,280ms] ease-[cubic-bezier(0.22,1,0.36,1),ease-out]"
                : "translate-y-[110%] opacity-0 duration-[200ms,160ms] ease-[cubic-bezier(0.4,0,1,1),ease-in]"
            }`
      }`}
    >
      <form className="relative grid h-full w-full grid-cols-2 items-center">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/2 transition-transform duration-300 ${
            isDark ? "bg-white" : "bg-[#3A2E31]"
          } ${category === "Modular" ? "translate-x-full" : ""}`}
        />
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="submit"
            formAction={selectHomeCategory.bind(null, item)}
            aria-pressed={item === category}
            className="relative z-10 flex h-full cursor-pointer items-center justify-center whitespace-nowrap px-2 transition-colors"
          >
            <Typography
              variant="body-lg"
              as="span"
              className={`font-medium transition-colors duration-300 ${
                item === category
                  ? isDark
                    ? "text-[#1E1B18]"
                    : "text-white"
                  : isDark
                    ? "text-white"
                    : "text-[#323232]"
              }`}
            >
              {item}
            </Typography>
          </button>
        ))}
      </form>
    </div>
  );
}
