-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- CreateEnum
CREATE TYPE "content_status" AS ENUM ('draft', 'published', 'archived');

-- CreateEnum
CREATE TYPE "site_type" AS ENUM ('premium', 'modular');

-- CreateTable
CREATE TABLE "home_banners" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "site_type" "site_type" NOT NULL,
    "banner_image_url" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "home_banners_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_home_banners_site_type" ON "home_banners"("site_type");

-- CreateIndex
CREATE INDEX "idx_home_banners_status" ON "home_banners"("status");

-- CreateIndex
CREATE INDEX "idx_home_banners_site_status_order" ON "home_banners"("site_type", "status", "display_order");

-- CreateIndex
CREATE INDEX "idx_home_banners_deleted_at" ON "home_banners"("deleted_at");
