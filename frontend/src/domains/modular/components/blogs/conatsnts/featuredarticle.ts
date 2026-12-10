import { ARTICLES } from "@/domains/modular/components/blogs/conatsnts/articles";

const [first] = ARTICLES;

export const FEATURED_ARTICLE = {
  label: "Featured Article",
  heading: first.title,
  description: first.description,
  category: first.category,
  date: first.date,
  image: first.image,
  cta: { label: "Read More", href: `/blogs/${first.slug}` },
};