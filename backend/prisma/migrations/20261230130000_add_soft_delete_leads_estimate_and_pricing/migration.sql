-- AlterTable
ALTER TABLE "leads_estimate" ADD COLUMN "deleted_at" TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "pricing_packages" ADD COLUMN "deleted_at" TIMESTAMPTZ;

-- CreateIndex
CREATE INDEX "idx_leads_estimate_deleted_at" ON "leads_estimate"("deleted_at");

-- CreateIndex
CREATE INDEX "idx_pricing_packages_deleted_at" ON "pricing_packages"("deleted_at");
