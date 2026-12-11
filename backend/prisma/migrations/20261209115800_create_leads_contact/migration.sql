-- CreateTable
CREATE TABLE "leads_contact" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "site_type" "site_type" NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(20),
    "subject" VARCHAR(255),
    "project_type" VARCHAR(100),
    "message" TEXT NOT NULL,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "leads_contact_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_leads_contact_created_at" ON "leads_contact"("created_at");

-- CreateIndex
CREATE INDEX "idx_leads_contact_site_type" ON "leads_contact"("site_type");

-- CreateIndex
CREATE INDEX "idx_leads_contact_status" ON "leads_contact"("status");

-- CreateIndex
CREATE INDEX "idx_leads_contact_deleted_at" ON "leads_contact"("deleted_at");
