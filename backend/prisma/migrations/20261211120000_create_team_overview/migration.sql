-- AlterTable
ALTER TABLE "teams" DROP COLUMN IF EXISTS "group_image_url";

-- CreateTable
CREATE TABLE "team_overview" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "heading" VARCHAR(255),
    "description" TEXT,
    "group_image_url" TEXT,
    "status" "content_status" NOT NULL DEFAULT 'draft',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "team_overview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_team_overview_status" ON "team_overview"("status");

-- CreateIndex
CREATE INDEX "idx_team_overview_deleted_at" ON "team_overview"("deleted_at");
