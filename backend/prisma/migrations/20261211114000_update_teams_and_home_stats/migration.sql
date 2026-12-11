-- CreateEnum
CREATE TYPE "home_stat_type" AS ENUM ('home', 'about');

-- AlterTable
ALTER TABLE "teams" ADD COLUMN "group_image_url" TEXT;

-- AlterTable
ALTER TABLE "home_stats" ADD COLUMN "type" "home_stat_type" NOT NULL DEFAULT 'home';

-- CreateIndex
CREATE INDEX "idx_home_stats_type" ON "home_stats"("type");

-- CreateIndex
CREATE INDEX "idx_home_stats_type_status_order" ON "home_stats"("type", "status", "display_order");
