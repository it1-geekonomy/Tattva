-- CreateTable
CREATE TABLE "leads_estimate" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "full_name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "project_type" VARCHAR(255) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "leads_estimate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_leads_estimate_created_at" ON "leads_estimate"("created_at");

-- CreateIndex
CREATE INDEX "idx_leads_estimate_status" ON "leads_estimate"("status");

-- CreateIndex
CREATE INDEX "idx_leads_estimate_deleted_at" ON "leads_estimate"("deleted_at");
