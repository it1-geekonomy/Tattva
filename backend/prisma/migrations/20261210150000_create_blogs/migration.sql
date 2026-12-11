-- CreateTable
CREATE TABLE "blog_categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(100) NOT NULL,
    "status" "content_status" NOT NULL DEFAULT 'published',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "blog_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blogs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "category_id" UUID NOT NULL,
    "blog_date" DATE NOT NULL,
    "read_time_minutes" SMALLINT,
    "short_description" TEXT,
    "intro_content" TEXT NOT NULL,
    "card_image_url" TEXT NOT NULL,
    "hero_image_url" TEXT,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "blogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog_content_blocks" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "blog_id" UUID NOT NULL,
    "heading" VARCHAR(255) NOT NULL,
    "short_description" TEXT,
    "image_url" TEXT,
    "image_caption" TEXT,
    "content" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blog_content_blocks_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_blog_block_caption_needs_image"
        CHECK ("image_caption" IS NULL OR "image_url" IS NOT NULL)
);

-- CreateIndex: blog_categories
CREATE UNIQUE INDEX "blog_categories_name_key" ON "blog_categories"("name");
CREATE INDEX "idx_blog_categories_status" ON "blog_categories"("status");
CREATE INDEX "idx_blog_categories_deleted_at" ON "blog_categories"("deleted_at");

-- CreateIndex: blogs
CREATE UNIQUE INDEX "blogs_slug_key" ON "blogs"("slug");
CREATE INDEX "idx_blogs_status_date" ON "blogs"("status", "blog_date" DESC);
CREATE INDEX "idx_blogs_category_date" ON "blogs"("category_id", "blog_date" DESC);
CREATE INDEX "idx_blogs_deleted_at" ON "blogs"("deleted_at");

-- CreateIndex: blog_content_blocks
CREATE UNIQUE INDEX "blog_content_blocks_blog_id_display_order_key"
    ON "blog_content_blocks"("blog_id", "display_order");

-- AddForeignKey
ALTER TABLE "blogs"
    ADD CONSTRAINT "blogs_category_id_fkey"
    FOREIGN KEY ("category_id") REFERENCES "blog_categories"("id")
    ON UPDATE CASCADE ON DELETE RESTRICT;

-- AddForeignKey
ALTER TABLE "blog_content_blocks"
    ADD CONSTRAINT "blog_content_blocks_blog_id_fkey"
    FOREIGN KEY ("blog_id") REFERENCES "blogs"("id")
    ON UPDATE CASCADE ON DELETE CASCADE;
