-- CreateTable
CREATE TABLE "premium_projects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "area" VARCHAR(100),
    "year" VARCHAR(20),
    "location" VARCHAR(255),
    "service" VARCHAR(255),
    "card_image_url" TEXT NOT NULL,
    "hero_images" JSONB NOT NULL DEFAULT '[]',
    "gallery_images" JSONB NOT NULL DEFAULT '[]',
    "paragraphs" JSONB NOT NULL DEFAULT '[]',
    "show_on_home" BOOLEAN NOT NULL DEFAULT false,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "premium_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modular_projects" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "card_image_url" TEXT NOT NULL,
    "overview_eyebrow" VARCHAR(100),
    "overview_heading" VARCHAR(255),
    "overview_paragraphs" JSONB NOT NULL DEFAULT '[]',
    "overview_facts" JSONB NOT NULL DEFAULT '[]',
    "gallery_eyebrow" VARCHAR(100),
    "gallery_heading" VARCHAR(255),
    "gallery_caption" VARCHAR(255),
    "gallery_main_image_url" TEXT,
    "gallery_images" JSONB NOT NULL DEFAULT '[]',
    "narrative_eyebrow" VARCHAR(100),
    "narrative_heading" VARCHAR(255),
    "narrative_paragraphs" JSONB NOT NULL DEFAULT '[]',
    "details_eyebrow" VARCHAR(100),
    "details_heading" VARCHAR(255),
    "details_paragraphs" JSONB NOT NULL DEFAULT '[]',
    "details_image_url" TEXT,
    "spaces_eyebrow" VARCHAR(100),
    "spaces_heading" VARCHAR(255),
    "spaces_footnote" VARCHAR(255),
    "show_on_home" BOOLEAN NOT NULL DEFAULT false,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "modular_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modular_project_spaces" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "project_id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "image_url" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "modular_project_spaces_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "premium_projects_slug_key" ON "premium_projects"("slug");

-- CreateIndex
CREATE INDEX "idx_premium_projects_status_order" ON "premium_projects"("status", "display_order");

-- CreateIndex
CREATE INDEX "idx_premium_projects_show_on_home" ON "premium_projects"("show_on_home");

-- CreateIndex
CREATE INDEX "idx_premium_projects_deleted_at" ON "premium_projects"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "modular_projects_slug_key" ON "modular_projects"("slug");

-- CreateIndex
CREATE INDEX "idx_modular_projects_status_order" ON "modular_projects"("status", "display_order");

-- CreateIndex
CREATE INDEX "idx_modular_projects_show_on_home" ON "modular_projects"("show_on_home");

-- CreateIndex
CREATE INDEX "idx_modular_projects_deleted_at" ON "modular_projects"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "modular_project_spaces_project_id_display_order_key" ON "modular_project_spaces"("project_id", "display_order");

-- AddForeignKey
ALTER TABLE "modular_project_spaces" ADD CONSTRAINT "modular_project_spaces_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "modular_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
