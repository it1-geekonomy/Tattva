import Banner, { type BannerProps } from "@/shared/components/modularbanner";

export type PortfolioDetailBannerProps = BannerProps;

/** Hero banner for dynamic portfolio detail pages, reusing the shared modular Banner. */
export default function PortfolioDetailBanner(
  props: PortfolioDetailBannerProps,
) {
  return <Banner {...props} />;
}
