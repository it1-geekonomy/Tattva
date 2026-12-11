import PageHero from "@/shared/components/PageHero/PageHero";

export const BLOGS_HERO = {
  eyebrow: "INSIGHTS & INSPIRATION",
  heading: "Ideas for Better Living.",
  description:
    "Explore thoughtful design ideas, practical tips and inspiration for creating beautiful and functional homes.",
  image: {
    src: "/blogs/blogsbanner.png",
    alt: "Modern living room with a cream sofa, wooden slat wall and a pendant lamp",
  },
} as const;
export default function BlogsPage() {
  return <PageHero {...BLOGS_HERO} />;
}