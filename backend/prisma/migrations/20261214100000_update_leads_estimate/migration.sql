-- UpdateEnum
CREATE TYPE "estimate_form_type" AS ENUM ('NORMAL', 'DETAILED');

-- DropIndex
DROP INDEX IF EXISTS "idx_leads_estimate_status";
DROP INDEX IF EXISTS "idx_leads_estimate_deleted_at";

-- DropColumn
ALTER TABLE "leads_estimate" DROP COLUMN "status";
ALTER TABLE "leads_estimate" DROP COLUMN "deleted_at";

-- AddColumns
ALTER TABLE "leads_estimate"
    ALTER COLUMN "project_type" DROP NOT NULL,
    ALTER COLUMN "message" DROP NOT NULL,
    ADD COLUMN "form_type" "estimate_form_type" NOT NULL DEFAULT 'NORMAL',
    ADD COLUMN "project_location" VARCHAR(255),
    ADD COLUMN "property_type" VARCHAR(100),
    ADD COLUMN "approximate_budget" DECIMAL(12,2),
    ADD COLUMN "areas_required" JSONB,
    ADD COLUMN "preferred_timeline" VARCHAR(100),
    ADD COLUMN "additional_requirements" TEXT;

-- CreateIndex
CREATE INDEX "idx_leads_estimate_form_type" ON "leads_estimate"("form_type");
