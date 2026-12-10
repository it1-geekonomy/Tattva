"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import ProjectShowcaseCard from "@/shared/components/ProjectShowcaseCard/ProjectShowcaseCard";
import ArrowCtaButton from "@/shared/components/ArrowCtaButton/ArrowCtaButton";
import {
  FEATURED_PROJECTS,
  FEATURED_PROJECTS_BATCH_SIZE,
  FEATURED_PROJECTS_INITIAL_COUNT,
  FEATURED_PROJECTS_VIEW_ALL,
} from "@/domains/featured-projects/constants/featuredProjects";

/**
 * Shows the first cards, then "View All". After it is clicked, more cards
 * load in batches as the visitor scrolls near the end of the list.
 */
export default function FeaturedProjectsList() {
  const [visibleCount, setVisibleCount] = useState(FEATURED_PROJECTS_INITIAL_COUNT);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const total = FEATURED_PROJECTS.length;
  const hasMore = visibleCount < total;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!isLoadingMore || !hasMore || !sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((count) => Math.min(count + FEATURED_PROJECTS_BATCH_SIZE, total));
        }
      },
      { rootMargin: "0px 0px 400px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isLoadingMore, hasMore, total, visibleCount]);

  const handleViewAll = () => {
    setIsLoadingMore(true);
    setVisibleCount((count) => Math.min(count + FEATURED_PROJECTS_BATCH_SIZE, total));
  };

  return (
    <>
      <ul className="grid w-full grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 lg:gap-y-20">
        {FEATURED_PROJECTS.slice(0, visibleCount).map((project, index) => {
          const card = (
            <ProjectShowcaseCard
              title={project.title}
              location={project.location}
              image={project.image}
              href={project.detail ? `/featured-projects/${project.slug}` : undefined}
            />
          );

          // The first cards render as normal; cards loaded later fade and
          // slide up as they scroll into view.
          if (index < FEATURED_PROJECTS_INITIAL_COUNT) {
            return <li key={project.slug}>{card}</li>;
          }

          return (
            <motion.li
              key={project.slug}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: (index % 2) * 0.12 }}
            >
              {card}
            </motion.li>
          );
        })}

      </ul>

      {/* "View All" is always shown until clicked; afterwards an invisible
          marker loads the next batch when it scrolls into view. */}
      {!isLoadingMore && (
        <ArrowCtaButton label={FEATURED_PROJECTS_VIEW_ALL.label} onClick={handleViewAll} />
      )}
      {isLoadingMore && hasMore && <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />}
    </>
  );
}
