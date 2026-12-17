-- CreateTable
CREATE TABLE "featured_projects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "card_image_url" TEXT NOT NULL,
    "overview_heading" VARCHAR(255),
    "overview" TEXT,
    "project_type" VARCHAR(100),
    "built_up_area" VARCHAR(100),
    "year" VARCHAR(20),
    "scope" VARCHAR(150),
    "main_image_url" TEXT,
    "gallery_images" JSONB NOT NULL DEFAULT '[]',
    "philosophy_eyebrow" VARCHAR(100),
    "philosophy_heading" VARCHAR(255),
    "philosophy_body" JSONB NOT NULL DEFAULT '[]',
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "featured_projects_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "featured_projects_slug_key" ON "featured_projects"("slug");

-- CreateIndex
CREATE INDEX "idx_featured_projects_status_order" ON "featured_projects"("status", "display_order");

-- CreateIndex
CREATE INDEX "idx_featured_projects_deleted_at" ON "featured_projects"("deleted_at");
