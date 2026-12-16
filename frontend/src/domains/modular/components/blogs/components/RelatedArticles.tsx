import Typography from "@/lib/Typography";
import { ARTICLES, type Article } from "@/domains/modular/components/blogs/conatsnts/articles";
import ArticleGrid from "./ArticleGrid";

const RELATED_COUNT = 3;

export default function RelatedArticles({ current }: { current: Article }) {
  // Same category first, then the rest in their listed order
  const related = ARTICLES.filter((a) => a.slug !== current.slug)
    .sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category))
    .slice(0, RELATED_COUNT);

  return (
    <section aria-labelledby="related-heading" className="w-full bg-white px-[clamp(20px,6.04vw,116px)] py-[clamp(40px,5vw,96px)]">
      <header className="mb-[clamp(24px,2.5vw,48px)] flex flex-col gap-[clamp(8px,0.8vw,16px)]">
        <Typography variant="body-lg" as="p" className="font-manrope font-semibold uppercase tracking-[0.12em] text-[#AC2A4E]">
          Keep Reading
        </Typography>
        <Typography variant="display-2xl" as="h2" id="related-heading" className="font-manrope font-semibold normal-case text-[#494949]">
          Related articles
        </Typography>
      </header>

      {/* Cards sit on white like the Figma: any card background inside the grid is overridden */}
      <div className="[&_a]:bg-white! [&_article]:bg-white! [&_li]:bg-white!">
        <ArticleGrid articles={related} />
      </div>
    </section>
  );
}