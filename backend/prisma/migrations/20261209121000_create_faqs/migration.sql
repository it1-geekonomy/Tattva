-- CreateTable
CREATE TABLE "faqs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "site_type" "site_type" NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_faqs_site_type" ON "faqs"("site_type");

-- CreateIndex
CREATE INDEX "idx_faqs_status" ON "faqs"("status");

-- CreateIndex
CREATE INDEX "idx_faqs_site_status_order" ON "faqs"("site_type", "status", "display_order");

-- CreateIndex
CREATE INDEX "idx_faqs_deleted_at" ON "faqs"("deleted_at");
