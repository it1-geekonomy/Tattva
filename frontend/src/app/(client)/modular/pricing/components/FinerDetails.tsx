import { Fragment } from "react";
import { Check } from "lucide-react";
import Typography from "@/lib/Typography";
import { cn } from "@/lib/utils";
import {
  FINER_DETAILS_CATEGORIES,
  FINER_DETAILS_HEADER,
  PACKAGE_COLUMNS,
} from "../const/finerdetails";

export default function FinerDetails() {
  return (
    <section
      id="finer-details"
      aria-labelledby="finer-details-heading"
      className="scroll-mt-15 bg-white px-5 py-8 sm:px-6 sm:py-12 lg:scroll-mt-17 lg:px-[10.25vw] lg:py-24 xl:scroll-mt-22"
    >
      <Typography
        as="p"
        variant="overline"
        className="pb-2 text-center leading-[1.5] tracking-normal text-[#AC2A4E] sm:pb-4 md:text-left"
      >
        {FINER_DETAILS_HEADER.eyebrow}
      </Typography>

      <div className="flex flex-col items-center gap-3 pb-6 text-center sm:gap-4 sm:pb-10 md:flex-row md:items-end md:justify-between md:text-left lg:pb-14">
        <Typography
          id="finer-details-heading"
          as="h2"
          variant="heading-42"
          className="font-medium leading-[1.35] text-[#494949]"
        >
          {FINER_DETAILS_HEADER.title}
        </Typography>

        <Typography
          as="p"
          variant="caption-12"
          className="leading-[1.85] text-[#706C6B] md:shrink-0"
        >
          {FINER_DETAILS_HEADER.subtitleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </Typography>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[42rem] border-separate border-spacing-0 text-left">
          <caption className="sr-only">
            Comparison of package inclusions across Essential, Signature, and
            Bespoke modular packages
          </caption>
          <colgroup>
            <col className="w-[38%]" />
            {PACKAGE_COLUMNS.map(({ key }) => (
              <col key={key} className="w-[20.6667%]" />
            ))}
          </colgroup>

          <thead>
            <tr>
              <th
                scope="col"
                className="border-y border-[#E6E2DE] py-4 pr-6 text-left align-middle sm:py-8"
              >
                <Typography
                  as="span"
                  variant="overline"
                  className="font-medium leading-[1.5] tracking-normal text-[#494949]"
                >
                  {FINER_DETAILS_HEADER.tableLabel}
                </Typography>
              </th>
              {PACKAGE_COLUMNS.map(({ key, name, homeSize, featured }) => (
                <th
                  key={key}
                  scope="col"
                  className={cn(
                    "border-y border-[#E6E2DE] px-4 py-4 text-center align-middle sm:py-8",
                    featured && "bg-[#FCF5F6]",
                  )}
                >
                  <Typography
                    as="span"
                    variant="h3"
                    className={cn(
                      "block text-center leading-[1.5]",
                      featured ? "text-[#AC2A4E]" : "text-[#494949]",
                    )}
                  >
                    {name}
                  </Typography>
                  <Typography
                    as="span"
                    variant="caption-12"
                    className="block text-center font-medium leading-[1.5] text-[#706C6B]"
                  >
                    {homeSize}
                  </Typography>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {FINER_DETAILS_CATEGORIES.map(({ category, rows }) => (
              <Fragment key={category}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={PACKAGE_COLUMNS.length + 1}
                    className="border-b border-[#E6E2DE] bg-white pt-3 pb-2 text-left sm:pt-5 sm:pb-4"
                  >
                    <Typography
                      as="span"
                      variant="label-12"
                      className="leading-[1.5] tracking-normal text-[#AC2A4E]"
                    >
                      {category}
                    </Typography>
                  </th>
                </tr>

                {rows.map(({ feature, values }, rowIndex) => {
                  const isLastRow = rowIndex === rows.length - 1;

                  return (
                    <tr key={feature}>
                      <th
                        scope="row"
                        className="border-b border-[#E6E2DE] py-3 pr-6 text-left font-normal sm:py-5"
                      >
                        <Typography
                          as="span"
                          variant="caption-12"
                          className="leading-[1.5] text-[#494949]"
                        >
                          {feature}
                        </Typography>
                      </th>

                      {PACKAGE_COLUMNS.map(({ key, featured }) => {
                        const { label, included } = values[key];
                        const showBottomBorder = !featured || isLastRow;

                        return (
                          <td
                            key={key}
                            className={cn(
                              "px-4 py-3 text-center align-middle sm:py-5",
                              showBottomBorder && "border-b border-[#E6E2DE]",
                              featured && "bg-[#FCF5F6]",
                            )}
                          >
                            <span className="inline-flex items-center justify-center gap-2">
                              {included && (
                                <Check
                                  aria-hidden="true"
                                  className="size-3.5 shrink-0 text-[#AC2A4E]"
                                  strokeWidth={1.75}
                                />
                              )}
                              <Typography
                                as="span"
                                variant="caption-12"
                                className="leading-[1.5] text-[#706C6B]"
                              >
                                {label}
                              </Typography>
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <Typography
        as="p"
        variant="caption-12"
        className="pt-4 text-center leading-[1.85] text-[#706C6B] sm:pt-6 md:text-left"
      >
        {FINER_DETAILS_HEADER.disclaimer}
      </Typography>
    </section>
  );
}
