-- CreateTable
CREATE TABLE "premium_services" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "card_image_url" TEXT NOT NULL,
    "icon_url" TEXT,
    "intro" TEXT NOT NULL,
    "gallery_image_1_url" TEXT,
    "gallery_image_2_url" TEXT,
    "approach_eyebrow" VARCHAR(100),
    "approach_heading" VARCHAR(255),
    "approach_body" TEXT,
    "included_eyebrow" VARCHAR(100),
    "included_heading" VARCHAR(255),
    "included_body" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "premium_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modular_services" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "card_image_url" TEXT NOT NULL,
    "banner_image_url" TEXT,
    "banner_title" VARCHAR(255),
    "intro_eyebrow" VARCHAR(100),
    "intro_heading_lines" JSONB NOT NULL DEFAULT '[]',
    "intro_paragraphs" JSONB NOT NULL DEFAULT '[]',
    "layouts_eyebrow" VARCHAR(100),
    "layouts_heading" VARCHAR(255),
    "layouts_description" TEXT,
    "design_details_eyebrow" VARCHAR(100),
    "design_details_heading" VARCHAR(255),
    "design_details_image_url" TEXT,
    "design_details" JSONB NOT NULL DEFAULT '[]',
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "modular_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modular_service_layouts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "service_id" UUID NOT NULL,
    "number" VARCHAR(20) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "image_url" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "modular_service_layouts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "premium_services_slug_key" ON "premium_services"("slug");

-- CreateIndex
CREATE INDEX "idx_premium_services_status_order" ON "premium_services"("status", "display_order");

-- CreateIndex
CREATE INDEX "idx_premium_services_deleted_at" ON "premium_services"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "modular_services_slug_key" ON "modular_services"("slug");

-- CreateIndex
CREATE INDEX "idx_modular_services_status_order" ON "modular_services"("status", "display_order");

-- CreateIndex
CREATE INDEX "idx_modular_services_deleted_at" ON "modular_services"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "modular_service_layouts_service_id_display_order_key" ON "modular_service_layouts"("service_id", "display_order");

-- AddForeignKey
ALTER TABLE "modular_service_layouts" ADD CONSTRAINT "modular_service_layouts_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "modular_services"("id") ON DELETE CASCADE ON UPDATE CASCADE;
