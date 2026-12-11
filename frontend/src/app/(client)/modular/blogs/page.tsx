import Typography from "@/lib/Typography";
import { MODULAR_PAGE } from "@/domains/modular/constants/styles";

export default function ModularBlogsPage() {
  return (
    <main className={`${MODULAR_PAGE} flex min-h-[60vh] items-center justify-center px-6 py-24`}>
      <h1>
        <Typography variant="h2" as="span" className="text-white">
          Blogs — coming soon
        </Typography>
      </h1>
    </main>
  );
}