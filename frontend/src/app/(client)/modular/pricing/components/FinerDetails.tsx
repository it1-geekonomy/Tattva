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
      aria-labelledby="finer-details-heading"
      className="bg-white px-3 py-12 sm:px-6 lg:px-[6.25vw] lg:py-24"
    >
      <Typography
        as="p"
        variant="overline"
        className="pb-4 tracking-normal text-[#AC2A4E]"
      >
        {FINER_DETAILS_HEADER.eyebrow}
      </Typography>

      <div className="flex flex-col gap-4 pb-10 md:flex-row md:items-end md:justify-between lg:pb-14">
        <Typography
          id="finer-details-heading"
          as="h2"
          variant="display-heading"
          className="leading-[1.35] tracking-normal text-[#494949]"
        >
          {FINER_DETAILS_HEADER.title}
        </Typography>

        <Typography
          as="p"
          variant="caption"
          className="leading-[1.85] text-[#706C6B] md:shrink-0"
        >
          {FINER_DETAILS_HEADER.subtitleLines[0]}
          <br />
          {FINER_DETAILS_HEADER.subtitleLines[1]}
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
                className="border-y border-[#E6E2DE] py-8 pr-6 text-left align-middle"
              >
                <Typography
                  as="span"
                  variant="overline"
                  className="font-medium tracking-normal text-[#494949]"
                >
                  {FINER_DETAILS_HEADER.tableLabel}
                </Typography>
              </th>
              {PACKAGE_COLUMNS.map(({ key, name, homeSize, featured }) => (
                <th
                  key={key}
                  scope="col"
                  className={cn(
                    "border-y border-[#E6E2DE] px-4 py-8 text-center align-middle",
                    featured && "bg-[#FCF5F6]",
                  )}
                >
                  <Typography
                    as="span"
                    variant="h2"
                    className={cn(
                      "block text-center tracking-normal",
                      featured ? "text-[#AC2A4E]" : "text-[#494949]",
                    )}
                  >
                    {name}
                  </Typography>
                  <Typography
                    as="span"
                    variant="tattva-editorial-home-size-12"
                    className="mt-1 block text-center font-medium tracking-normal text-[#706C6B]"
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
                    className="border-b border-[#E6E2DE] bg-white pt-10 pb-4 text-left"
                  >
                    <Typography
                      as="span"
                      variant="body-sm"
                      className="tracking-normal text-[#AC2A4E]"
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
                        className="border-b border-[#E6E2DE] py-5 pr-6 text-left font-normal"
                      >
                        <Typography
                          as="span"
                          variant="tattva-editorial-inclusion-15"
                          className="text-[#494949]"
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
                              "px-4 py-5 text-center align-middle",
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
                                variant="tattva-editorial-inclusion-15"
                                className="text-[#706C6B]"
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
        variant="tattva-editorial-draft-pricing-disclaimer-12"
        className="pt-6 leading-[1.85] text-[#706C6B]"
      >
        {FINER_DETAILS_HEADER.disclaimer}
      </Typography>
    </section>
  );
}
