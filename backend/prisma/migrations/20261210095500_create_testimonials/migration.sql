-- CreateTable
CREATE TABLE "testimonials" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_name" VARCHAR(255) NOT NULL,
    "project_name" VARCHAR(255),
    "message" TEXT NOT NULL,
    "client_image_url" TEXT,
    "testimonial_image_url" TEXT,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_testimonials_status" ON "testimonials"("status");

-- CreateIndex
CREATE INDEX "idx_testimonials_created_at" ON "testimonials"("created_at");

-- CreateIndex
CREATE INDEX "idx_testimonials_deleted_at" ON "testimonials"("deleted_at");
