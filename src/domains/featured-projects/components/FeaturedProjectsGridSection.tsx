import FeaturedProjectsList from "@/domains/featured-projects/components/FeaturedProjectsList";

export default function FeaturedProjectsGridSection() {
  return (
    <section className="w-full bg-[#FFFFFF] pt-10 lg:pt-16">
      <div className="flex w-full flex-col items-center gap-12 px-3 lg:gap-20 lg:px-[6.25vw]">
        <FeaturedProjectsList />
      </div>
    </section>
  );
}
